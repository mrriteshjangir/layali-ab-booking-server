// Import necessary modules
import moment from "moment";
import { MoreThanOrEqual } from "typeorm";
import bcrypt from "bcryptjs";
import { geneRandStrWithPrefix } from "../assets/utils";
import { makeEmail } from "@src/v1/assets/email-handler";
import { AppDataSource } from "@src/v1/assets/configs/db";
import { User, OTP, UserFcmToken } from "@src/v1/entities";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { create, deleteOne, find} from "@src/v1/db-operations";
import { RATE_LIMIT_OTP_COUNT } from "@src/v1/assets/constants";
import { ErrorHandler } from "@src/v1/assets/libs/error-handler";

/**
 * Checks if the OTP rate limit is exceeded for a given email (global limit across all types).
 * @param email - The email to check
 * @param type - The OTP type (e.g., 'LOGIN', 'SIGNUP') - kept for backward compatibility but not used in filtering
 * @param OTPModel - The OTP entity (TypeORM)
 * @returns {Promise<boolean>} - true if rate limit exceeded, false otherwise
 */
export const checkOtpRateLimit = async (
  email: string,
  type: string,
  OTPModel: any,
): Promise<boolean> => {
  try {
    // Get one day ago
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Global rate limiting per email (regardless of type) to prevent abuse
    const count = await AppDataSource.getRepository(OTPModel).count({
        where: {
            email,
            type,
            createdAt: MoreThanOrEqual(oneDayAgo)
        }
    });

    // Return true if count is greater than or equal to the rate limit
    return count >= RATE_LIMIT_OTP_COUNT;
  } catch (error) {
    // Log error
    logger.error("Error in checkOtpRateLimit => ", error);

    // Return false if error occurs
    return false;
  }
};

// Function to convert in lower case and replace spaces with hyphens
export const toLCaseWithHyphens = async (text: string) => {
  try {
    // Verify text type
    if (typeof text !== "string") throw new Error("Input must be a string");

    // Convert text to upper case and replace all spaces with hyphens
    const result = text.toLowerCase().replace(/\s+/g, "-").trim();

    // Return
    return result;
  } catch (error) {
    // Log error
    logger.error("Error at toLCaseWithHyphens => ", error.message);

    // Generate a random string with hyphens in case of error
    const randomString = Math.random()
      .toString(36)
      .substring(2, 12)
      .replace(/./g, "-");

    // Return
    return randomString;
  }
};

// Send General Notifications
export const sendGeneralNotifictions = async (
  targetUserId: string,
  title: string,
  body: string,
  data?: Record<string, any>,
) => {
  try {
    // Check if user has active FCM tokens
    const { docs: tokensDocs } = await find(
      UserFcmToken,
      { userId: targetUserId, isActive: true },
      { fcmToken: 1, _id: 0 },
      null,
      { lean: true },
    );

    // Filter out inactive tokens
    const fcmTokens = tokensDocs
      .map((doc: any) => doc.fcmToken)
      .filter(Boolean);
    if (!fcmTokens.length) return;

    // Prepare notification payload
    const { sendToDevice, sendToMultipleDevices } =
      await import("@src/v1/assets/fcm-handler");
    const rawData = data && typeof data === "object" ? data : {};
    const stringData: Record<string, string> = {};
    for (const [key, value] of Object.entries(rawData)) {
      if (value === undefined || value === null) continue;
      stringData[key] = String(value);
    }

    const notification = {
      title,
      body,
      data: stringData,
    };

    if (fcmTokens.length === 1) {
      await sendToDevice(fcmTokens[0], notification);
    } else {
      await sendToMultipleDevices(fcmTokens, notification);
    }
  } catch (error) {
    // Log error
    logger.error("Error at sendGeneralNotifictions => ", error);

    // Handle the error
    throw error;
  }
};

// Send Email OTP
export const sendEmailOtp = async (
  targetEmail: string,
  type: string,
  userId: string,
) => {
  try {
    // Generate numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpId = await geneRandStrWithPrefix("EOTP", 12);

    logger.info(`Creating OTP for userId: ${userId}`);

    // Save OTP
    const { doc: otpDoc,success} = await create(OTP, {
      type,
      otpId,
      userId,
      isVerified: false,
      email: targetEmail,
      createdAt: new Date(),
      otp: await bcrypt.hash(otp, 10),
      expiryAt: moment().add(10, "minutes").toDate(),
    },true);

    // Return error if OTP creation fails
    if (!otpDoc || !success)
    {
      // Delete user OTP if creation fails
      await deleteOne(User, { _id: userId });
      throw new ErrorHandler(
        500,
        "OTP_SAVE_FAILED",
        "Failed to save OTP",
      );
    }

    // Send Email
    const emailRes = await makeEmail("EMAIL_OTP", targetEmail, {
      otp,
      year: new Date().getFullYear(),
    });

    // Return error if email sending fails
    if (!emailRes.success)
      throw new ErrorHandler(
        500,
        "EMAIL_SEND_FAILED",
        "Failed to send OTP email",
      );

    // Return success response
    return { success: true, otpId };
  } catch (error) {
    // Log error
    logger.error("Error at sendEmailOtp => ", error);

    // Handle the error
    return { success: false, error };
  }
};
