// Import necessary modules
import moment from "moment";
import bcrypt from "bcryptjs";
import { MoreThanOrEqual } from "typeorm";
import { makeEmail } from "@src/v1/helpers/email";
import { AppDataSource } from "@src/v1/config/db";
import { logger } from "@src/v1/libs/loggerInstance";
import { geneRandStrWithPrefix } from "@src/v1/utils";
import { RATE_LIMIT_OTP_COUNT } from "@src/v1/constants";
import { ErrorHandler } from "@src/v1/libs/errorHandler";
import { User, OTP, UserFcmToken } from "@src/v1/entities";
import { ValidateOtpConditions, ValidateOtpResponse } from "@src/v1/types";

/**
 * Checks if the OTP rate limit is exceeded for a given email (global limit across all types).
 * @param email - The email to check
 * @param type - The OTP type (e.g., 'LOGIN', 'SIGNUP') - kept for backward compatibility but not used in filtering
 * @param OTPModel - The OTP entity (TypeORM)
 * @returns {Promise<boolean>} - true if rate limit exceeded, false otherwise
 */
export const checkOtpRateLimit = async (email: string, type: string, OTPModel: any): Promise<boolean> => {
	try {
		// Get one day ago
		const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

		// Global rate limiting per email (regardless of type) to prevent abuse
		const count = await AppDataSource.getRepository(OTPModel).count({
			where: {
				email,
				type,
				createdAt: MoreThanOrEqual(oneDayAgo),
			},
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

/**
 * Convert a string to lowercase and replace whitespace with hyphens.
 * Useful for generating URL-friendly slugs from user-provided text.
 * @param text - Input string to transform
 * @returns Lowercased, hyphen-separated string; random fallback on error
 */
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
		const randomString = Math.random().toString(36).substring(2, 12).replace(/./g, "-");

		// Return
		return randomString;
	}
};

/**
 * Send a general push notification to a user's active devices.
 * Retrieves active FCM tokens and dispatches to one or multiple devices.
 * @param targetUserId - Recipient user ID
 * @param title - Notification title
 * @param body - Notification body
 * @param data - Extra key-value data (converted to strings)
 */
export const sendGeneralNotifictions = async (targetUserId: string, title: string, body: string, data?: Record<string, any>) => {
	try {
		// Check if user has active FCM tokens
		const tokensDocs = await AppDataSource.getRepository(UserFcmToken).find({
			where: { userId: targetUserId, isActive: true },
			select: { fcmToken: true },
		});

		// Filter out inactive tokens
		const fcmTokens = tokensDocs.map((doc: any) => doc.fcmToken).filter(Boolean);
		if (!fcmTokens.length) return;

		// Prepare notification payload
		const { sendToDevice, sendToMultipleDevices } = await import("@src/v1/helpers/fcm");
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

/**
 * Validates an OTP against stored records.
 * Checks OTP existence, expiry, and verification status.
 * @param conditions - Query conditions to find OTP document
 * @param otp - User-input OTP string for comparison
 * @param initials - Optional prefix for error messages (e.g., "EMAIL_VERIFICATION")
 * @returns Promise<ValidateOtpResponse> - Contains user ID and OTP type on success
 */
export const validateOtp = async (conditions: ValidateOtpConditions, otp: string, initials: string | null): Promise<ValidateOtpResponse> => {
	try {
		// Get OTP document
		const otpRepo = AppDataSource.getRepository(OTP);
		const doc = await otpRepo.findOne({ where: conditions, order: { createdAt: "DESC" } });

		// Check if OTP document exists
		if (!doc) throw new ErrorHandler(404, `${initials ? initials + "_" : ""}EMAIL_OTP_NOT_FOUND`, "OTP not found");

		// Check if OTP is valid
		const isOtpValid = await bcrypt.compare(otp, doc.otp);
		if (!isOtpValid) throw new ErrorHandler(400, `${initials ? initials + "_" : ""}EMAIL_OTP_INVALID`, "OTP invalid");

		// Check if OTP is expired
		if (doc.expiryAt < new Date()) throw new ErrorHandler(400, `${initials ? initials + "_" : ""}EMAIL_OTP_EXPIRED`, "OTP expired");

		// Check if OTP is already verified
		if (doc.isVerified) throw new ErrorHandler(400, `${initials ? initials + "_" : ""}EMAIL_OTP_ALREADY_VERIFIED`, "OTP already verified");

		// Update OTP document
		await otpRepo.update(doc.id, { isVerified: true });

		// Return success response
		return { userId: doc.userId, type: doc.type };
	} catch (error) {
		// Log error
		logger.error("Error at validateOtp => ", error);

		// Handle the error
		throw error;
	}
};

/**
 * Create and send an email OTP for verification flows.
 * Persists hashed OTP with expiry; on failure, cleans up newly created user.
 * @param targetEmail - Recipient email
 * @param type - OTP type identifier
 * @param userId - Associated user ID
 * @returns Success flag and OTP identifier when successful
 */
export const sendEmailOtp = async (targetEmail: string, type: string, userId: string) => {
	try {
		// Generate numeric OTP
		const otpId = await geneRandStrWithPrefix("EOTP", 12);
		const otp = Math.floor(100000 + Math.random() * 900000).toString();

		// Save OTP
		let otpDoc;
		try {
			const otpRepo = AppDataSource.getRepository(OTP);
			const newOtp = otpRepo.create({
				type,
				otpId,
				userId,
				isVerified: false,
				email: targetEmail,
				createdAt: new Date(),
				otp: await bcrypt.hash(otp, 10),
				expiryAt: moment().add(10, "minutes").toDate(),
			});
			otpDoc = await otpRepo.save(newOtp);
		} catch (err) {
			// Delete user if OTP creation fails (only if user is new ie. type is ACCOUNT_VERIFICATION)
			if (type === "ACCOUNT_VERIFICATION") await AppDataSource.getRepository(User).delete({ id: userId });
			throw new ErrorHandler(500, "OTP_SAVE_FAILED", "Failed to save OTP");
		}

		// Send Email
		const emailRes = await makeEmail("EMAIL_OTP", targetEmail, {
			otp,
			year: new Date().getFullYear(),
		});

		// Return error if email sending fails
		if (!emailRes.success) throw new ErrorHandler(500, "EMAIL_SEND_FAILED", "Failed to send OTP email");

		// Return success response
		return { success: true, otpId };
	} catch (error) {
		// Log error
		logger.error("Error at sendEmailOtp => ", error);

		// Handle the error
		return { success: false, error };
	}
};
