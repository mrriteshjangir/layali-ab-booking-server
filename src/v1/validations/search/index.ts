import { ajvInstance } from "@src/v1/assets/libs/ajv-instance";
import { AjvSchemaBP } from "@src/v1/assets/interface";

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

export const SearchListingVal = ajvInstance.compile({
    type: "object",
    properties: {
        latitude: { type: "number", nullable: true },
        longitude: { type: "number", nullable: true },
        radiusKm: { type: "number", minimum: 0.1, default: 10, nullable: true },
        city: { type: "string", nullable: true },
        minGuests: { type: "integer", minimum: 1, nullable: true },
        maxGuests: { type: "integer", minimum: 1, nullable: true },
        minPrice: { type: "number", minimum: 0, nullable: true },
        maxPrice: { type: "number", minimum: 0, nullable: true },
        petsAllowed: { type: "boolean", nullable: true },
        smokingAllowed: { type: "boolean", nullable: true },
        page: { type: "integer", minimum: 1, default: 1, nullable: true },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 10, nullable: true },
        checkIn: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$", nullable: true },
        checkOut: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$", nullable: true },
    flexibleDates: { type: "integer", minimum: 0, maximum: 7, nullable: true },
    amenityIds: {
        type: "array",
        items: { type: "integer" },
        minItems: 0,
        uniqueItems: true,
        nullable: true
    }
},
additionalProperties: false
} as AjvSchemaBP);
