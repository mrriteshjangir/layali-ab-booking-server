import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "@src/v1/config/db";
import { IRequest } from "@src/v1/interfaces";
import { JWT_SECRET } from "@src/v1/constants";
import { NextFunction, Response } from "express";
import { logger } from "@src/v1/libs/loggerInstance";
import { ACCOUNT_RECOVERY_OTP_TYPE } from "@src/v1/types";
import { findDuplicate } from "@src/v1/helpers/duplicates";
import { User, OTP, UserFcmToken } from "@src/v1/entities";
import { checkOtpRateLimit, sendEmailOtp, validateOtp } from "@src/v1/helpers";
import { ErrorHandler, universalErrorHandler } from "@src/v1/libs/errorHandler";

/**
 * Get the current authenticated user's profile.
 * Reads userId from req.userData and returns the user document.
 * @param req - Request with authenticated userData
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const getUserAPI = async (req: IRequest, res: Response, _next: NextFunction) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Find user by ID
		const repo = db.getRepository(User);
		const user = await repo.findOne({ where: { id: userId } });

		// Check if user exists
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Return user with normalized deposit status
		res.status(200).json({ success: true, doc: user });
	} catch (error) {
		// Log error
		logger.error("Error at getUser => ", error);

		// Handle the error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Remove a saved FCM token for the authenticated user.
 * @param req - Request containing userData and fcmToken in body
 * @param res - Express response
 */
export const removeFcmTokenAPI = async (req: IRequest, res: Response) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Get FCM token from request body
		const { fcmToken } = req.body;

		// Get FCM token repository
		const tokenRepo = db.getRepository(UserFcmToken);

		// Delete FCM token
		await tokenRepo.delete({ userId, fcmToken });

		// Return success
		return res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at removeFcmToken => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Get paginated users list.
 * Accepts page and limit query params, returns users and pagination metadata.
 * @param req - Request with pagination query params
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const getUsersAPI = async (req: IRequest, res: Response, _next: NextFunction) => {
	try {
		// Get user repository
		const repo = db.getRepository(User);
		const page = Number(req.query.page) || 1;
		const limit = Number(req.query.limit) || 10;
		const skip = (page - 1) * limit;

		// Find users with pagination
		const [users, count] = await repo.findAndCount({
			skip,
			take: limit,
			order: { createdAt: "DESC" },
		});

		// Return users
		res.status(200).json({
			success: true,
			docs: users,
			count,
			page,
			limit,
			pages: Math.ceil(count / limit),
		});
	} catch (error) {
		// Log error
		logger.error("Error at getUsers => ", error);

		// Handle the error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Update mutable fields of the authenticated user.
 * Removes immutable fields and applies updates to the user record.
 * @param req - Request containing userData and update body
 * @param res - Express response
 */
export const updateUserAPI = async (req: IRequest, res: Response) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Get user repository
		const repo = db.getRepository(User);

		// Check if user exists
		const user = await repo.findOne({ where: { id: userId } });
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Flatten address if present (entity has flattened columns)
		const body = { ...req.body };

		// Remove immutable fields
		delete body.id;
		delete body.email;
		delete body.password;
		delete body.createdAt;

		// Check if there are any fields to update
		if (Object.keys(body).length === 0) return res.status(400).json({ success: true, code: "NOTHING_TO_UPDATE" });

		// Update user
		await repo.update({ id: userId }, body);

		// Return success response
		return res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at updateUser => ", error);

		// Handle the error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Change password for the authenticated user.
 * Verifies oldPassword and replaces it with a newly hashed password.
 * @param req - Request containing userData and old/new passwords
 * @param res - Express response
 */
export const changePasswordAPI = async (req: IRequest, res: Response) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Get body parameters
		const { oldPassword, newPassword } = req.body;

		// Get user repository
		const repo = db.getRepository(User);

		// Check if user exists - need to select password explicitly
		const user = await repo.findOne({
			where: { id: userId },
			select: ["id", "password"],
		});

		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Check if old password matches
		const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
		if (!isPasswordValid) return res.status(401).json({ success: false, code: "PASSWORD_INVALID" });

		// Update password
		await repo.update({ id: userId }, { password: await bcrypt.hash(newPassword, 10) });

		// Return success response
		return res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at changePasswordAPI => ", error);

		// Handle the error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Authenticate user credentials and issue a JWT.
 * Applies rememberMe logic to choose token expiration.
 * @param req - Request containing email, password, optional rememberMe
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const loginUser = async (req: IRequest, res: Response, _next: NextFunction) => {
	try {
		// Get body parameters
		const password = req.body?.password?.trim();
		const email = req.body.email?.toLowerCase()?.trim();

		// Get remember me
		const rememberMe = req.body?.rememberMe === true ? true : false;

		// Check if user exists
		const userRepo = db.getRepository(User);
		const user = await userRepo.findOne({
			where: { email },
			select: ["id", "role", "name", "isActive", "profileImage", "isEmailVerified", "password"],
		});

		// Check if user exists
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Validate user active status
		if (!user.isActive) return res.status(403).json({ success: false, code: "NOT_ACTIVE" });

		// Check if user entered correct password
		const isPasswordValid = await bcrypt.compare(password, user.password);
		if (!isPasswordValid) return res.status(401).json({ success: false, code: "PASSWORD_INVALID" });

		// Validate email is verified
		if (email && !user.isEmailVerified) return res.status(403).json({ success: false, code: "EMAIL_NOT_VERIFIED" });

		// Create a JWT token
		const userData: IRequest["userData"] = {
			role: user.role,
			name: user.name,
			userId: user.id,
			email: user.email,
			isActive: user.isActive,
			profileImage: user.profileImage,
			isEmailVerified: user.isEmailVerified,
		};

		// Set token expiration
		const expiration = rememberMe ? "30d" : "7d";

		// Create a token
		const token = jwt.sign(userData, JWT_SECRET, { expiresIn: expiration });

		// Update user last logged in
		const repo = db.getRepository(User);
		await repo.update({ id: user.id }, { lastLoggedIn: new Date(), ipAddress: req.ip });

		// Return result
		return res.status(200).json({ success: true, token, uId: user.id });
	} catch (error) {
		logger.error("Error at loginUser => ", error);

		// Handle the error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Create a new user account and enqueue email verification OTP.
 * On success, passes control to sendEmailOtpAPI via next().
 * @param req - Request containing signup payload
 * @param res - Express response
 * @param next - Next function to trigger OTP sending
 */
export const signup = async (req: IRequest, res: Response, next: NextFunction) => {
	try {
		// Get body parameters
		const { email, password } = req.body;

		// Initialize fields
		const fields = [];

		// Push fields to update
		if (email)
			fields.push({
				field: "email",
				value: email,
				nAlias: "email",
			});

		// Call function to check duplicate
		const duplicates = await findDuplicate(User, fields);

		// If duplicate found
		if (!duplicates.success) return res.status(409).json(duplicates);

		// Create a new user
		const repo = db.getRepository(User);
		const newUser = repo.create({
			...req.body,
			email,
			isActive: true,
			ipAddress: req.ip,
			password: await bcrypt.hash(password, 10),
		});

		// Save user
		const savedUser = await repo.save(newUser, { reload: true });
		if (!savedUser) return res.status(500).json({ success: false, code: "SOMETHING_WENT_WRONG" });

		// Attach email and type to req.body
		req.body = { email, type: "ACCOUNT_VERIFICATION" };

		// Attach userId to req.userData
		req.userData = { userId: (savedUser as unknown as User).id };

		// Send OTP
		next();
	} catch (error) {
		logger.error("Error at signup => ", error);

		// Handle the error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Send email OTP for account actions.
 * @param req - Request containing email/type or Authorization for protected types
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const sendEmailOtpAPI = async (req: IRequest, res: Response, _next: NextFunction) => {
	try {
		// Get data
		const { userId } = req.userData;
		const { email, type } = req.body;

		// Connect to database
		const userRepo = db.getRepository(User);
		let emailForOTP = email;

		// Set email to user's current email if type is verification current
		if (type === "EMAIL_VERIFICATION_CURRENT") emailForOTP = (await userRepo.findOne({ where: { id: userId } }))?.email;

		// Determine target email based on type
		if (!emailForOTP) return res.status(400).json({ success: false, code: "EMAIL_REQUIRED" });

		// Check rate limit
		const isLimited = await checkOtpRateLimit(emailForOTP, type, OTP);
		if (isLimited) return res.status(429).json({ success: false, code: "OTP_LIMIT_EXCEEDED" });

		// Send OTP
		const { success: emailSuccess, otpId } = await sendEmailOtp(emailForOTP, type, userId);
		if (!emailSuccess || !otpId) return res.status(500).json({ success: false, code: "EMAIL_SEND_FAILED" });

		// Return success
		res.status(200).json({ success: true, otpId });
	} catch (error) {
		// Log error
		logger.error("Error at sendEmailOtp => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Request an OTP for account recovery by email (no token required).
 * Validates that the email is registered; enforces rate limiting; returns otpId.
 * @param req - Request containing email
 * @param res - Express response
 */
export const forgotAccountAPI = async (req: IRequest, res: Response) => {
	try {
		// Get data
		const { email } = req.body;

		// Connect to database
		const userRepo = db.getRepository(User);
		const user = await userRepo.findOne({
			where: { email },
			select: ["id", "email", "isActive", "isEmailVerified"],
		});
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Check rate limit
		const isLimited = await checkOtpRateLimit(email, ACCOUNT_RECOVERY_OTP_TYPE, OTP);
		if (isLimited) return res.status(429).json({ success: false, code: "OTP_LIMIT_EXCEEDED" });

		// Send OTP
		const { success: emailSuccess, otpId } = await sendEmailOtp(email, ACCOUNT_RECOVERY_OTP_TYPE, user.id);
		if (!emailSuccess || !otpId) return res.status(500).json({ success: false, code: "EMAIL_SEND_FAILED" });

		// Return success
		return res.status(200).json({ success: true, otpId });
	} catch (error) {
		// Log error
		logger.error("Error at forgotAccountAPI => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Resend an OTP for account actions.
 * Validates email and type; enforces rate limiting; returns otpId.
 * @param req - Request containing email/type or Authorization for protected types
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const resendEmailOTP = async (req: IRequest, res: Response) => {
	try {
		// Get data
		const { email, type } = req.body;

		// Connect to database
		const userRepo = db.getRepository(User);
		const user = await userRepo.findOne({
			where: { email },
			select: ["id", "email"],
		});
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Check rate limit
		const isLimited = await checkOtpRateLimit(email, type, OTP);
		if (isLimited) return res.status(429).json({ success: false, code: "OTP_LIMIT_EXCEEDED" });

		// Send OTP
		const { success: emailSuccess, otpId } = await sendEmailOtp(email, type, user.id);
		if (!emailSuccess || !otpId) return res.status(500).json({ success: false, code: "EMAIL_SEND_FAILED" });

		// Return success
		return res.status(200).json({ success: true, otpId });
	} catch (error) {
		// Log error
		logger.error("Error at resendEmailOTP => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Verify an OTP by otpId and code, and mark it as verified.
 * For ACCOUNT_VERIFICATION, marks user's email as verified.
 * @param req - Request containing otpId and otp
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const verifyOtpAPI = async (req: IRequest, res: Response, _next: NextFunction) => {
	try {
		// Get data
		const { otpId, otp } = req.body;

		// Connect to database
		const userRepo = db.getRepository(User);

		// Get otp document
		const { userId, type } = await validateOtp({ otpId }, otp, null);

		// if type is ACCOUNT_VERIFICATION, then update user isActive to true
		if (type === "ACCOUNT_VERIFICATION") await userRepo.update({ id: userId }, { isEmailVerified: true });

		// Return success
		res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at verifyOtpAPI => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Verify current and new email OTPs and update the user's email.
 * Enforces dual verification when a current email exists.
 * @param req - Request with userData, newEmail, newEmailOtp, currentEmailOtp
 * @param res - Express response
 * @param _next - Next function (unused)
 */
export const verifyAndUpdateEmailAPI = async (req: IRequest, res: Response, _next: NextFunction) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;
		const { newEmail, newEmailOtp, currentEmailOtp } = req.body;

		// Connect to database
		const userRepo = db.getRepository(User);

		// Get Access to Current User
		const user = await userRepo.findOne({ where: { id: userId } });
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// 1. Verify Current Email OTP
		await validateOtp({ userId, email: user.email, type: "EMAIL_VERIFICATION_CURRENT" }, currentEmailOtp, "CURRENT");

		// 2. Verify New Email OTP
		await validateOtp({ userId, email: newEmail, type: "EMAIL_VERIFICATION_NEW" }, newEmailOtp, "NEW");

		// 3. Check if new email is already registered by another user
		const existingUser = await userRepo.findOne({ where: { email: newEmail } });
		if (existingUser && existingUser.id !== userId) return res.status(409).json({ success: false, code: "EMAIL_ALREADY_REGISTERED" });

		// 4. Update Email
		await userRepo.update({ id: userId }, { email: newEmail });

		// Send response
		res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at verifyAndUpdateEmail => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Save or update an FCM token for the authenticated user.
 * Upserts token by userId + fcmToken, optionally updates deviceType.
 * @param req - Request containing userData and fcmToken/deviceType
 * @param res - Express response
 */
export const saveFcmTokenAPI = async (req: IRequest, res: Response) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Get FCM token and device type from request body
		const { fcmToken, deviceType } = req.body;

		// Connect to database
		const userRepo = db.getRepository(User);
		const tokenRepo = db.getRepository(UserFcmToken);

		// Check if user exists
		const user = await userRepo.findOne({ where: { id: userId } });
		if (!user) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Update or insert FCM token
		const existing = await tokenRepo.findOne({ where: { userId, fcmToken } });
		if (existing) {
			await tokenRepo.update(
				{ id: existing.id },
				{
					updatedAt: new Date(),
					...(deviceType ? { deviceType } : {}),
				},
			);
		} else {
			const newToken = tokenRepo.create({
				userId,
				fcmToken,
				deviceType,
			});
			await tokenRepo.save(newToken);
		}

		// Return success
		return res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at saveFcmToken => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Deactivate current account (token required).
 * Sets user.isActive to false.
 * Future: Cascade deactivate across account-level resources (listings, bookings, tokens).
 */
export const deactivateAccountAPI = async (req: IRequest, res: Response) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Connect to database
		const repo = db.getRepository(User);
		const exists = await repo.findOne({ where: { id: userId }, select: ["id", "isActive"] });
		if (!exists) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Deactivate account if not already inactive
		if (!exists.isActive) return res.status(400).json({ success: false, code: "USER_ALREADY_DEACTIVATED" });

		// Update account status
		await repo.update({ id: userId }, { isActive: false });

		/**
		 * TODO (account-level cascade):
		 * - Set isActive=false for all listings owned by the user
		 * - Disable future booking creation; flag existing bookings
		 * - Disable FCM tokens for the user
		 * - Pause calendar syncs and external integrations
		 */

		return res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at deactivateAccountAPI => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};

/**
 * Delete current account (token required).
 * Removes user record.
 * Future: Hard-delete or soft-delete cascades across all related resources safely.
 */
export const deleteAccountAPI = async (req: IRequest, res: Response) => {
	try {
		// Get user ID from request
		const { userId } = req.userData;

		// Connect to database
		const repo = db.getRepository(User);
		const exists = await repo.findOne({ where: { id: userId }, select: ["id"] });
		if (!exists) return res.status(404).json({ success: false, code: "USER_NOT_FOUND" });

		// Delete user account
		await repo.delete({ id: userId });

		/**
		 * TODO (account-level cascade):
		 * - Delete or anonymize listings, images, bookings
		 * - Revoke FCM tokens and sessions
		 * - Remove OTP records and audit trails while respecting compliance
		 * - Handle external storage (S3) objects if any
		 */

		return res.status(200).json({ success: true });
	} catch (error) {
		// Log error
		logger.error("Error at deleteAccountAPI => ", error);

		// Handle error
		if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
		universalErrorHandler(error as any, res);
	}
};
