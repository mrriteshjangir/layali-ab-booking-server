/**
 * Arbitrary key-value map used across utility types.
 */
export type UnknownObject = { [key: string]: any };

/**
 * Allowed base types for Ajv schema definitions.
 */
export type AJVTypes = "number" | "integer" | "string" | "boolean" | "array" | "object" | "null";

/**
 * Listing type classification.
 */
export enum ListingType {
	ENTIRE_PLACE = "Entire place",
	PRIVATE_ROOM = "Private room",
	SHARED_ROOM = "Shared room",
}

/**
 * Property type classification.
 */
export enum PropertyType {
	APARTMENT = "Apartment",
	HOUSE = "House",
	VILLA = "Villa",
	CABIN = "Cabin",
	TINY_HOME = "Tiny Home",
	LOFT = "Loft",
	OTHER = "Other",
}

/**
 * Supported email OTP operation types.
 */
export const ACCOUNT_RECOVERY_OTP_TYPE = "ACCOUNT_FORGOT";

/**
 * Response shape for OTP validation.
 */
export type ValidateOtpResponse = { userId: string; type: string };
export type ValidateOtpConditions = { userId?: string; email?: string; type?: string; otpId?: string };
