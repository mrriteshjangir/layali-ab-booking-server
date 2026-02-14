// User validation schema
import { AjvSchemaBP } from "@src/v1/interfaces";
import { ajvInstance } from "@src/v1/libs/ajvInstance";

/**
 * Validate login payload with email, password, optional rememberMe.
 */
export const AuthVal = ajvInstance.compile({
	type: "object",
	properties: {
		email: { type: "string", minLength: 5, maxLength: 100 },
		password: { type: "string", minLength: 6, maxLength: 18 },
		rememberMe: { type: "boolean" },
	},
	required: ["email", "password"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate signup payload; requires email, password, name.
 * If role is HOST, also requires bic and iban.
 */
export const SignupVal = ajvInstance.compile({
	type: "object",
	properties: {
		profileImage: { type: "string", maxLength: 500 },
		name: { type: "string", minLength: 2, maxLength: 100 },
		email: { type: "string", minLength: 5, maxLength: 100 },
		bic: { type: "string", minLength: 5, maxLength: 50 },
		iban: { type: "string", minLength: 5, maxLength: 50 },
		role: { type: "string", enum: ["HOST", "USER"] },
		password: { type: "string", minLength: 6, maxLength: 18 },
		addressName: { type: "string", minLength: 2, maxLength: 100 },
		addressStreet: { type: "string", minLength: 2, maxLength: 100 },
		addressHouseNo: { type: "string", minLength: 1, maxLength: 10 },
		addressExt: { type: "string", minLength: 2, maxLength: 100 },
		addressZip: { type: "string", minLength: 3, maxLength: 10 },
	},
	required: ["email", "password", "name"],
	if: {
		properties: { role: { const: "HOST" } },
	},
	then: {
		required: ["bic", "iban"],
	},
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate mutable user fields for update; disallows additional properties.
 */
export const UpdateUserVal = ajvInstance.compile({
	type: "object",
	properties: {
		profileImage: { type: "string", maxLength: 500 },
		name: { type: "string", minLength: 2, maxLength: 100 },
		email: { type: "string", minLength: 5, maxLength: 100 },
		bic: { type: "string", minLength: 5, maxLength: 50 },
		iban: { type: "string", minLength: 5, maxLength: 50 },
		role: { type: "string", enum: ["HOST", "USER"] },
		addressName: { type: "string", minLength: 2, maxLength: 100 },
		addressStreet: { type: "string", minLength: 2, maxLength: 100 },
		addressHouseNo: { type: "string", minLength: 1, maxLength: 10 },
		addressExt: { type: "string", minLength: 2, maxLength: 100 },
		addressZip: { type: "string", minLength: 3, maxLength: 10 },
	},
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate saving of FCM token; requires fcmToken, optional deviceType.
 */
export const SaveFcmTokenVal = ajvInstance.compile({
	type: "object",
	properties: {
		fcmToken: { type: "string", minLength: 10, maxLength: 500 },
		deviceType: { type: "string", minLength: 2, maxLength: 20 },
	},
	required: ["fcmToken"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate removal of an FCM token; requires fcmToken.
 */
export const RemoveFcmTokenVal = ajvInstance.compile({
	type: "object",
	properties: {
		fcmToken: { type: "string", minLength: 10, maxLength: 500 },
	},
	required: ["fcmToken"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate OTP verification payload; requires otpId and 6-digit otp.
 */
export const VerifyOtpVal = ajvInstance.compile({
	type: "object",
	properties: {
		otp: { type: "string", minLength: 6, maxLength: 6 },
		otpId: { type: "string", minLength: 10, maxLength: 500 },
	},
	required: ["otpId", "otp"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate change password payload; requires oldPassword and newPassword.
 */
export const ChangePasswordVal = ajvInstance.compile({
	type: "object",
	properties: {
		oldPassword: { type: "string", minLength: 6, maxLength: 18 },
		newPassword: { type: "string", minLength: 6, maxLength: 18 },
	},
	required: ["oldPassword", "newPassword"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate send-email-otp payload; requires type and optional email.
 */
export const SendEmailOtpVal = ajvInstance.compile({
	type: "object",
	properties: {
		email: { type: "string", minLength: 5, maxLength: 100 },
		type: { type: "string", minLength: 2, maxLength: 50 },
	},
	required: ["type"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate forgot account payload; requires email only.
 */
export const ForgotAccountVal = ajvInstance.compile({
	type: "object",
	properties: {
		email: { type: "string", minLength: 5, maxLength: 100 },
	},
	required: ["email"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate resend email OTP payload; requires email and type.
 */
export const ResendEmailOtpVal = ajvInstance.compile({
	type: "object",
	properties: {
		email: { type: "string", minLength: 5, maxLength: 100 },
		type: { type: "string", minLength: 2, maxLength: 50 },
	},
	required: ["email", "type"],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate email update payload; requires newEmail, newEmailOtp, and currentEmailOtp.
 */
export const EmailUpdateVal = ajvInstance.compile({
	type: "object",
	properties: {
		newEmail: { type: "string", minLength: 5, maxLength: 100 },
		newEmailOtp: { type: "string", minLength: 6, maxLength: 6 },
		currentEmailOtp: { type: "string", minLength: 6, maxLength: 6 },
	},
	required: ["newEmail", "newEmailOtp", "currentEmailOtp"],
	additionalProperties: false,
} as AjvSchemaBP);
