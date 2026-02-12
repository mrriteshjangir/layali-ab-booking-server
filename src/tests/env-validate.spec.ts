import { envValidate } from "@src/v1/assets/configs/env-validate";

describe("Environment Validation", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    process.env.IP = "0.0.0.0";
    process.env.PORT = "8080";
    process.env.NODE_ENV = "development";
    process.env.JWT_SECRET = "a".repeat(32);
    process.env.SIGNED_HEX_KEY = "a".repeat(32);
    process.env.SIGNED_HEX_IV = "a".repeat(16);
    process.env.BACKEND_URL = "https://api.example.com";
    process.env.FRONTEND_URL = "https://example.com";
    process.env.ALLOWED_DOMAINS = "http://localhost:3000";
    process.env.EMAIL_NAME = "Layali";
    process.env.EMAIL_ADDRESS = "test@example.com";
    process.env.RESEND_API_KEY = "test_key";
    process.env.GOOGLE_MAPS_API_KEY = "test";
    process.env.AWS_REGION = "us-east-1";
    process.env.AWS_BUCKET_NAME = "bucket";
    process.env.LOGO_URL = "https://example.com/logo.png";
    process.env.SUPPORT_EMAIL = "support@example.com";
    process.env.MYSQL_HOST = "localhost";
    process.env.MYSQL_PORT = "3306";
    process.env.MYSQL_USER = "root";
    process.env.MYSQL_PASSWORD = "";
    process.env.MYSQL_DB_NAME = "test";
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("should pass with valid environment", () => {
    expect(() => envValidate()).not.toThrow();
  });

  it("should throw if MYSQL_HOST is missing", () => {
    delete process.env.MYSQL_HOST;
    expect(() => envValidate()).toThrow("Missing required environment variables: MYSQL_HOST");
  });

  it("should throw if MYSQL_PORT is invalid", () => {
    process.env.MYSQL_PORT = "not-a-port";
    expect(() => envValidate()).toThrow("MYSQL_PORT must be a valid port number");
  });

  it("should throw if JWT_SECRET is too short", () => {
    process.env.JWT_SECRET = "short";
    expect(() => envValidate()).toThrow("JWT_SECRET must be at least 32 characters long");
  });
});
