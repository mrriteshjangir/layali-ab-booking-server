import { ListingType, PropertyType } from "@src/v1/assets/types";
import { ajvInstance } from "@src/v1/assets/libs/ajv-instance";
import { AjvSchemaBP } from "@src/v1/assets/interface";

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
    location: {
        city: string;
        country: string;
        address: string; // Full address for geocoding
    };
    imageUrls: string[];
}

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
        location: {
            type: "object",
            properties: {
                city: { type: "string" },
                country: { type: "string" },
                address: { type: "string" }
            },
            required: ["city", "country", "address"]
        },
        imageUrls: {
            type: "array",
            items: { type: "string" },
            minItems: 1
        }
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
        "location",
        "imageUrls"
    ],
    additionalProperties: false
} as AjvSchemaBP);

export const UpdateAmenitiesVal = ajvInstance.compile({
    type: "object",
    properties: {
        amenityIds: {
            type: "array",
            items: { type: "integer" },
            minItems: 0,
            uniqueItems: true
        }
    },
    required: ["amenityIds"],
    additionalProperties: false
} as AjvSchemaBP);
