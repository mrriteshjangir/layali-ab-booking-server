
import "reflect-metadata";
import "dotenv/config";
import { db } from "../src/v1/assets/configs/db";
import { User } from "../src/v1/entities/User";
import { Listing } from "../src/v1/entities/Listing";
import { Location } from "../src/v1/entities/Location";
import { Availability } from "../src/v1/entities/Availability";
import { ListingType, PropertyType } from "../src/v1/assets/types";

const seed = async () => {
    try {
        console.log("Initializing database connection...");
        await db.initialize();
        console.log("Database connected.");

        // 1. Create Host User
        console.log("Creating host user...");
        const userRepo = db.getRepository(User);
        let host = await userRepo.findOne({ where: { email: "host@example.com" } });
        
        if (!host) {
            host = new User();
            host.name = "Test Host";
            host.email = "host@example.com";
            host.password = "password123"; // Should be hashed in real app
            host.role = "HOST";
            host.isEmailVerified = true;
            await userRepo.save(host);
            console.log("Host user created.");
        } else {
            console.log("Host user already exists.");
        }

        // 2. Create Location (Amsterdam)
        console.log("Creating location...");
        const locationRepo = db.getRepository(Location);
        const location = new Location();
        location.city = "Amsterdam";
        location.country = "Netherlands";
        location.latitude = 52.3676;
        location.longitude = 4.9041;
        location.geom = "POINT(4.9041 52.3676)";
        
        await locationRepo.save(location);
        console.log("Location created.");

        // 3. Create Listing
        console.log("Creating listing...");
        const listingRepo = db.getRepository(Listing);
        const listing = new Listing();
        listing.title = "Beautiful Canal Apartment";
        listing.description = "A lovely apartment in the heart of Amsterdam.";
        listing.pricePerNight = 150;
        listing.cleaningFee = 30;
        listing.bedrooms = 2;
        listing.beds = 2;
        listing.bathrooms = 1;
        listing.maxGuests = 4;
        listing.listingType = ListingType.ENTIRE_PLACE;
        listing.propertyType = PropertyType.APARTMENT;
        listing.petsAllowed = true;
        listing.smokingAllowed = false;
        listing.host = host;
        listing.location = location;

        await listingRepo.save(listing);
        console.log("Listing created.");

        // 4. Create Availability
        console.log("Creating availability...");
        const availabilityRepo = db.getRepository(Availability);
        const availability = new Availability();
        const today = new Date();
        const endDate = new Date();
        endDate.setDate(today.getDate() + 180);

        availability.startDate = today.toISOString().split('T')[0];
        availability.endDate = endDate.toISOString().split('T')[0];
        availability.listing = listing;

        await availabilityRepo.save(availability);
        console.log("Availability created.");

        console.log("Seeding complete.");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding data:", error);
        process.exit(1);
    }
};

seed();
