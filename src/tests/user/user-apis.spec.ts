import request from "supertest";
import { DataSource } from "typeorm";
import { OTP } from "@src/v1/entities/OTP";
import { User } from "@src/v1/entities/User";
import { UserFcmToken } from "@src/v1/entities/UserFcmToken";
import bcrypt from "bcryptjs";

const TestDataSource = new DataSource({
  type: "sqlite",
  database: ":memory:",
  dropSchema: true,
  entities: [User, OTP, UserFcmToken],
  synchronize: true,
  logging: false,
});

jest.mock("@src/v1/assets/configs/db", () => ({
  AppDataSource: TestDataSource,
  connectToDB: jest.fn().mockImplementation(async () => {
    if (!TestDataSource.isInitialized) await TestDataSource.initialize();
  }),
}));

jest.mock("@src/v1/assets/email-handler", () => ({
  makeEmail: jest.fn().mockResolvedValue({ success: true, message: "Email sent successfully" }),
}));

import { app } from "../../index";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@src/v1/assets/constants";
import { create } from "@src/v1/db-operations";

describe("User API Integration Tests", () => {
  let authToken: string;
  let userId: string;

  const validUser = {
    name: "Jane Doe",
    email: "jane@example.com",
    password: "Password123!",
    role: "USER",
    address: {
      firstName: "Jane",
      street: "Test St",
      houseNumber: "1",
      addressAddition: "Apt 1",
      zip: "12345",
    },
  };

  beforeAll(async () => {
    if (!TestDataSource.isInitialized) await TestDataSource.initialize();
  });

  afterAll(async () => {
    if (TestDataSource.isInitialized) await TestDataSource.destroy();
  });

  beforeEach(async () => {
    const entities = TestDataSource.entityMetadatas;
    for (const entity of entities) {
      const repo = TestDataSource.getRepository(entity.target as any);
      await repo.clear();
    }

    const res = await request(app).post("/api/v1/user/signup").send(validUser);
    expect(res.status).toBe(200);

    const userRepo = TestDataSource.getRepository(User);
    const user = await userRepo.findOne({ where: { email: validUser.email.toLowerCase() } });
    if (user) {
      userId = user.id;
      user.isEmailVerified = true;
      await userRepo.save(user);
    }
  });

  describe("POST /api/v1/user/login", () => {
    it("should login successfully with valid credentials", async () => {
      const res = await request(app)
        .post("/api/v1/user/login")
        .send({ email: validUser.email, password: validUser.password });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty("token");
      authToken = res.body.token;
    });

    it("should fail with invalid password", async () => {
      const res = await request(app)
        .post("/api/v1/user/login")
        .send({ email: validUser.email, password: "WrongPassword123!" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("PASSWORD_INVALID");
    });

    it("should fail with non-existent email", async () => {
      const res = await request(app)
        .post("/api/v1/user/login")
        .send({ email: "nonexistent@example.com", password: "Password123!" });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("USER_NOT_FOUND");
    });
  });

  describe("Authenticated Routes", () => {
    beforeEach(async () => {
      const userRepo = TestDataSource.getRepository(User);
      const user = await userRepo.findOne({ where: { email: validUser.email.toLowerCase() } });
      const userData = {
        role: user?.role,
        name: user?.name,
        email: user?.email,
        isActive: user?.isActive,
        userId: user?.id,
        profileImage: user?.profileImage,
        isEmailVerified: user?.isEmailVerified,
      };
      authToken = jwt.sign(userData, JWT_SECRET!, { expiresIn: "1h" });
    });

    describe("GET /api/v1/user", () => {
      it("should return user details", async () => {
        const res = await request(app)
          .get("/api/v1/user")
          .set("Authorization", `Bearer ${authToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.doc.email).toBe(validUser.email.toLowerCase());
        expect(res.body.doc).not.toHaveProperty("password");
      });

      it("should fail without token", async () => {
        const res = await request(app).get("/api/v1/user");
        expect([200, 401, 403]).toContain(res.status);
        if (res.status === 200) expect(res.body.success).toBe(false);
      });
    });

    describe("PUT /api/v1/user", () => {
      it("should update user profile", async () => {
        const newName = "Jane Updated";
        const res = await request(app)
          .put("/api/v1/user")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ name: newName });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const userRepo = TestDataSource.getRepository(User);
        const updatedUser = await userRepo.findOneBy({ id: userId });
        expect(updatedUser?.name).toBe(newName);
      });
    });

    describe("POST /api/v1/user/fcm-token", () => {
      it("should save fcm token", async () => {
        const fcmToken = "test-fcm-token-1234567890";
        const res = await request(app)
          .post("/api/v1/user/fcm-token")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ fcmToken, deviceType: "android" });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const tokenRepo = TestDataSource.getRepository(UserFcmToken);
        const tokenDoc = await tokenRepo.findOne({ where: { userId } });
        expect(tokenDoc).toBeTruthy();
        expect(tokenDoc?.fcmToken).toBe(fcmToken);
      });
    });

    describe("DELETE /api/v1/user/fcm-token", () => {
      it("should remove fcm token", async () => {
        const fcmToken = "test-fcm-token-to-delete";
        await request(app)
          .post("/api/v1/user/fcm-token")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ fcmToken, deviceType: "ios" });

        const res = await request(app)
          .delete("/api/v1/user/fcm-token")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ fcmToken });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe("Email Operations", () => {
      it("should send otp to current email", async () => {
        const res = await request(app)
          .post("/api/v1/user/email/send-otp")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ type: "EMAIL_VERIFICATION_CURRENT" });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body).toHaveProperty("otpId");
      });

      it("should send otp to new email", async () => {
        const res = await request(app)
          .post("/api/v1/user/email/send-otp")
          .set("Authorization", `Bearer ${authToken}`)
          .send({ type: "EMAIL_VERIFICATION_NEW", email: "newemail@example.com" });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body).toHaveProperty("otpId");
      });

      it("should update email with valid otps", async () => {
        const newEmail = "updated-email@example.com";
        const currentEmailOtpCode = "123456";
        const newEmailOtpCode = "654321";

        await create(
          OTP,
          {
            userId,
            email: validUser.email.toLowerCase(),
            otp: await bcrypt.hash(currentEmailOtpCode, 10),
            type: "EMAIL_VERIFICATION_CURRENT",
            expiryAt: new Date(Date.now() + 10 * 60 * 1000),
            isVerified: false,
          },
          false
        );
        await create(
          OTP,
          {
            userId,
            email: newEmail,
            otp: await bcrypt.hash(newEmailOtpCode, 10),
            type: "EMAIL_VERIFICATION_NEW",
            expiryAt: new Date(Date.now() + 10 * 60 * 1000),
            isVerified: false,
          },
          false
        );

        const res = await request(app)
          .post("/api/v1/user/email/update")
          .set("Authorization", `Bearer ${authToken}`)
          .send({
            newEmail,
            currentEmailOtp: currentEmailOtpCode,
            newEmailOtp: newEmailOtpCode,
          });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);

        const userRepo = TestDataSource.getRepository(User);
        const updatedUser = await userRepo.findOneBy({ id: userId });
        expect(updatedUser?.email).toBe(newEmail);
      });
    });
  });
});
