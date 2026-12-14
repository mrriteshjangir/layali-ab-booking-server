process.env.JWT_SECRET = "test-secret";

import request from "supertest";
import { DataSource } from "typeorm";
import { OTP } from "@src/v1/entities/OTP";
import { User } from "@src/v1/entities/User";
import { UserFcmToken } from "@src/v1/entities/UserFcmToken";
import { Listing } from "@src/v1/entities/Listing";
import { Location } from "@src/v1/entities/Location";
import { Image } from "@src/v1/entities/Image";
import { Availability } from "@src/v1/entities/Availability";
import { CalendarSync } from "@src/v1/entities/CalendarSync";
import { Amenity } from "@src/v1/entities/Amenity";
import { ListingType, PropertyType } from "@src/v1/types";
import jwt from "jsonwebtoken";

// Use hardcoded secret for tests if constant is undefined
const TEST_JWT_SECRET = process.env.JWT_SECRET || "test-secret";

// Mock Geocoding
jest.mock("@src/v1/libs/geocoding", () => ({
    geocodeAddress: jest.fn().mockResolvedValue({ lat: 40.7128, lng: -74.0060 })
}));

// Create a test DataSource
const TestDataSource = new DataSource({
    type: "sqlite",
    database: ":memory:",
    dropSchema: true,
    entities: [User, OTP, UserFcmToken, Listing, Location, Image, Availability, CalendarSync, Amenity],
    synchronize: true,
    logging: false
});

// Mock the DB config BEFORE importing app
jest.mock("@src/v1/config/db", () => ({
    AppDataSource: TestDataSource,
    db: TestDataSource,
    connectToDB: jest.fn().mockImplementation(async () => {
        if (!TestDataSource.isInitialized) {
            await TestDataSource.initialize();
        }
    })
}));

// Import app AFTER mocking
import { app } from "../../index";

describe("Listing API Integration Tests", () => {
    let authToken: string;
    let userId: string;

    beforeAll(async () => {
        if (!TestDataSource.isInitialized) {
            await TestDataSource.initialize();
        }
    });

    afterAll(async () => {
        if (TestDataSource.isInitialized) {
            await TestDataSource.destroy();
        }
    });

    beforeEach(async () => {
        // Clear tables
        if (TestDataSource.driver.options.type === 'sqlite') {
            await TestDataSource.query('PRAGMA foreign_keys = OFF');
        }
        
        const entities = TestDataSource.entityMetadatas;
        for (const entity of entities) {
            const repository = TestDataSource.getRepository(entity.target as any);
            await repository.clear();
        }

        if (TestDataSource.driver.options.type === 'sqlite') {
            await TestDataSource.query('PRAGMA foreign_keys = ON');
        }

        // Create a user and login to get token
        const userRepo = TestDataSource.getRepository(User);
        const user = userRepo.create({
            name: "Host User",
            email: "host@example.com",
            password: "hashedPassword",
            role: "HOST",
            isActive: true,
            isEmailVerified: true
        });
        const savedUser = await userRepo.save(user);
        userId = savedUser.id;

        authToken = jwt.sign({
            userId: savedUser.id,
            email: savedUser.email,
            role: savedUser.role
        }, TEST_JWT_SECRET, { expiresIn: "1h" });
    });

    it("should successfully create a listing with flattened location fields", async () => {
        const newListing = {
            title: "Beautiful Apartment",
            description: "A very nice place to stay with great views.",
            pricePerNight: 100,
            cleaningFee: 50,
            bedrooms: 2,
            beds: 2,
            bathrooms: 1.5,
            maxGuests: 4,
            listingType: ListingType.ENTIRE_PLACE,
            propertyType: PropertyType.APARTMENT,
            petsAllowed: true,
            smokingAllowed: false,
            // Flattened location fields
            locationCity: "New York",
            locationCountry: "USA",
            locationAddress: "123 Main St",
            imageUrls: ["http://example.com/image1.jpg"]
        };

        const res = await request(app)
            .post("/api/v1/listing")
            .set("Authorization", `Bearer ${authToken}`)
            .send(newListing);

        // Check for specific failure case
        if (!res.body.success) {
            // Log failure details if needed
        }

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty("id");
        expect(res.body.data.title).toBe(newListing.title);

        // Verify Listing in DB
        const listingRepo = TestDataSource.getRepository(Listing);
        const listing = await listingRepo.findOne({
            where: { id: res.body.data.id },
            relations: ["location"]
        });

        expect(listing).toBeTruthy();
        expect(listing?.location).toBeTruthy();
        expect(listing?.location.city).toBe(newListing.locationCity);
        expect(listing?.location.country).toBe(newListing.locationCountry);
        expect(listing?.location.geom).toBeDefined();
    });

    it("should fail when missing required flattened location fields", async () => {
        const invalidListing = {
            title: "Incomplete Listing",
            description: "Missing location details",
            pricePerNight: 100,
            bedrooms: 1,
            beds: 1,
            bathrooms: 1,
            maxGuests: 2,
            listingType: ListingType.PRIVATE_ROOM,
            propertyType: PropertyType.HOUSE,
            petsAllowed: false,
            smokingAllowed: false,
            // Missing location fields
            imageUrls: ["http://example.com/image1.jpg"]
        };

        const res = await request(app)
            .post("/api/v1/listing")
            .set("Authorization", `Bearer ${authToken}`)
            .send(invalidListing);

        expect(res.status).toBe(400);
        // Expect validation error about missing locationCity, etc.
    });

    it("rejects an unauthenticated amenities update", async () => {
        const res = await request(app)
            .put("/api/v1/listing/00000000-0000-4000-8000-000000000001/amenities")
            .send({ amenityIds: [] });
        expect(res.status).toBe(401);
    });

    it("rejects an amenities update by a different user", async () => {
        const created = await request(app)
            .post("/api/v1/listing")
            .set("Authorization", `Bearer ${authToken}`)
            .send({
                title: "Test apartment",
                description: "A test listing for authorization checks.",
                pricePerNight: 100, cleaningFee: 0, bedrooms: 2, beds: 2,
                bathrooms: 1, maxGuests: 4, listingType: ListingType.ENTIRE_PLACE,
                propertyType: PropertyType.APARTMENT, petsAllowed: false, smokingAllowed: false,
                locationCity: "New York", locationCountry: "USA",
                locationAddress: "123 Main St", imageUrls: ["http://example.com/image1.jpg"]
            });
        expect(created.status).toBe(201);
        const other = await TestDataSource.getRepository(User).save(
            TestDataSource.getRepository(User).create({
                name: "Other Host", email: "other@example.com", password: "hashedPassword",
                role: "HOST", isActive: true, isEmailVerified: true
            })
        );
        const otherToken = jwt.sign({ userId: other.id, email: other.email, role: other.role },
            TEST_JWT_SECRET, { expiresIn: "1h" });
        const res = await request(app)
            .put(`/api/v1/listing/${created.body.data.id}/amenities`)
            .set("Authorization", `Bearer ${otherToken}`)
            .send({ amenityIds: [] });
        expect(res.status).toBe(403);
    });
});
