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

// Mock email handler to prevent sending real emails
jest.mock("@src/v1/helpers/email", () => ({
  makeEmail: jest.fn().mockResolvedValue({ success: true, message: "Email sent successfully" }),
}));

// Import app AFTER mocking
import { app } from "../../index";

describe("User Signup Integration Tests", () => {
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
    const entities = TestDataSource.entityMetadatas;
    for (const entity of entities) {
      const repository = TestDataSource.getRepository(entity.target as any);
      await repository.clear();
    }
  });

  const validUser = {
    name: "John Doe",
    email: "john@example.com",
    password: "Password123!",
    role: "USER",
    addressName: "John",
    addressStreet: "Main St",
    addressHouseNo: "123",
    addressExt: "Apt 4B",
    addressZip: "10001",
  };
  
  it("should successfully signup a new user", async () => {
    const res = await request(app)
      .post("/api/v1/user/signup")
      .send(validUser);

    if (!res.body.success) {
        // Log failure details if needed
    }

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty("otpId");

    // Verify user was created in DB
    const userRepo = TestDataSource.getRepository(User);
    const user = await userRepo.findOneBy({ email: validUser.email });
    expect(user).toBeTruthy();
    expect(user?.name).toBe(validUser.name);
    
    // Check address fields (flattened from req.body.address)
    expect(user?.addressStreet).toBe(validUser.addressStreet);
    expect(user?.addressName).toBe(validUser.addressName);
    expect(user?.addressZip).toBe(validUser.addressZip); 
  });

  it("should fail when signing up with an existing email", async () => {
    // Create first user
    await request(app)
      .post("/api/v1/user/signup")
      .send(validUser);

    // Try to create same user again
    const res = await request(app)
      .post("/api/v1/user/signup")
      .send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("ERR_DUPLICATION");
  });
});
