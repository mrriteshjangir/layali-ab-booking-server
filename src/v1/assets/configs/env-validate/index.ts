import { logger } from "@src/v1/assets/libs/logger-instance";

/**
 * Validates that all required environment variables are present.
 * Throws if any critical env vars are missing or invalid.
 */
export const envValidate = () => {
  try {
    const requiredVars = [
      "IP",
      "PORT",
      "NODE_ENV",
      "JWT_SECRET",
      "BACKEND_URL",
      "FRONTEND_URL",
      "ALLOWED_DOMAINS",
      "EMAIL_NAME",
      "EMAIL_ADDRESS",
      "RESEND_API_KEY",
      "GOOGLE_MAPS_API_KEY",
      "AWS_REGION",
      "AWS_BUCKET_NAME",
      "LOGO_URL",
      "SUPPORT_EMAIL",
      "MYSQL_HOST",
      "MYSQL_PORT",
      "MYSQL_USER",
      "MYSQL_DB_NAME",
    ];

    const missingVars = requiredVars.filter((name) => !process.env[name]);
    if (missingVars.length > 0) {
      const message = `Missing required environment variables: ${missingVars.join(", ")}`;
      logger.error(message);
      throw new Error(message);
    }

    if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must be at least 32 characters long");
    }

    if (process.env.BACKEND_URL) {
      try {
        new URL(process.env.BACKEND_URL);
      } catch {
        throw new Error("BACKEND_URL must be a valid URL (e.g. https://api.example.com)");
      }
    }

    const port = parseInt(process.env.MYSQL_PORT || "", 10);
    if (Number.isNaN(port) || port < 1 || port > 65535) {
      throw new Error("MYSQL_PORT must be a valid port number (1-65535)");
    }

    logger.info("All environment variables validated successfully");
  } catch (error) {
    logger.error("Error validating environment variables => ", error);
    throw error;
  }
};
