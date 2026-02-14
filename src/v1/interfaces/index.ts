/**
 * Interface for extended Express Request object with user data
 */
import { Request } from "express";
import { AJVTypes, UnknownObject, ListingType, PropertyType } from "@src/v1/types";

/**
 * Interface for extended Express Request object with user data
 */
export interface IRequest extends Request {
	userData: {
		name?: string;
		role?: string;
		email?: string;
		isActive?: boolean;
		profileImage?: string;
		userId?: string;
		isEmailVerified?: boolean;
	};
}

/**
 * Interface for AJV schema blueprint
 */
export interface AjvSchemaBP {
	type: AJVTypes;
	if?: UnknownObject;
	required?: string[];
	not?: UnknownObject;
	then?: UnknownObject;
	else?: UnknownObject;
	properties: UnknownObject;
	dependencies?: UnknownObject;
	additionalProperties: boolean;
}

/**
 * Interface for updating amenities; requires amenityIds array of integers.
 */
export interface UpdateAmenitiesDto {
	amenityIds: number[];
}

/**
 * Interface for email data
 */
export interface EmailData {
	[key: string]: string | number | boolean | object | undefined | null | string | Date;
}

/**
 * Interface for rate limit configuration
 */
export interface RateLimitConfig {
	windowMs: number;
	message?: string;
	maxRequests: number;
}

/**
 * Interface for FCM notification data
 */
export interface FCMNotificationData {
	title: string;
	body: string;
	data?: {
		[key: string]: string;
	};
	imageUrl?: string;
}

/**
 * Interface for FCM target options
 */
export interface FCMTargetOptions {
	userId?: string;
	fcmToken?: string;
	topic?: string;
	condition?: string;
}

/**
 * Interface for creating a listing
 */
export interface CreateListingDto {
	title: string;
	description: string;
	pricePerNight: number;
	cleaningFee?: number;
	bedrooms: number;
	beds: number;
	bathrooms: number;
	maxGuests: number;
	listingType: ListingType;
	propertyType: PropertyType;
	petsAllowed: boolean;
	smokingAllowed: boolean;
	locationCity: string;
	locationCountry: string;
	locationAddress: string; // Full address for geocoding
	imageUrls: string[];
}

/**
 * Interface for search listing DTO
 */
export interface SearchListingDto {
	latitude?: number;
	longitude?: number;
	radiusKm?: number;
	city?: string;
	minGuests?: number;
	maxGuests?: number;
	minPrice?: number;
	maxPrice?: number;
	petsAllowed?: boolean;
	smokingAllowed?: boolean;
	page?: number;
	limit?: number;
	checkIn?: string;
	checkOut?: string;
	flexibleDates?: number;
	amenityIds?: number[];
}
