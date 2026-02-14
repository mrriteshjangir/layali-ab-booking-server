// ListingType and PropertyType enums
import { AjvSchemaBP } from "@src/v1/interfaces";
import { ajvInstance } from "@src/v1/libs/ajvInstance";
import { ListingType, PropertyType } from "@src/v1/types";

/**
 * Validate create-listing payload with required fields, enums, and arrays.
 */
export const CreateListingVal = ajvInstance.compile({
	type: "object",
	properties: {
		title: { type: "string", minLength: 5 },
		description: { type: "string", minLength: 10 },
		pricePerNight: { type: "number", minimum: 0 },
		cleaningFee: { type: "number", minimum: 0, nullable: true },
		bedrooms: { type: "integer", minimum: 0 },
		beds: { type: "integer", minimum: 0 },
		bathrooms: { type: "number", minimum: 0 },
		maxGuests: { type: "integer", minimum: 1 },
		listingType: { type: "string", enum: Object.values(ListingType) },
		propertyType: { type: "string", enum: Object.values(PropertyType) },
		petsAllowed: { type: "boolean" },
		smokingAllowed: { type: "boolean" },
		locationCity: { type: "string" },
		locationCountry: { type: "string" },
		locationAddress: { type: "string" },
		imageUrls: {
			type: "array",
			items: { type: "string" },
			minItems: 1,
		},
	},
	required: [
		"title",
		"description",
		"pricePerNight",
		"bedrooms",
		"beds",
		"bathrooms",
		"maxGuests",
		"listingType",
		"propertyType",
		"petsAllowed",
		"smokingAllowed",
		"locationCity",
		"locationCountry",
		"locationAddress",
		"imageUrls",
	],
	additionalProperties: false,
} as AjvSchemaBP);

/**
 * Validate updating amenities; requires amenityIds array of integers.
 */
export const UpdateAmenitiesVal = ajvInstance.compile({
	type: "object",
	properties: {
		amenityIds: {
			type: "array",
			items: { type: "integer" },
			minItems: 0,
			uniqueItems: true,
		},
	},
	required: ["amenityIds"],
	additionalProperties: false,
} as AjvSchemaBP);
