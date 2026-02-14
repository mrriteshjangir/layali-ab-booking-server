import { components, buildErrorResponse } from "@src/v1/docs/common/schemas";

export const searchPaths = {
	"/search": {
		get: {
			summary: "Search listings",
			parameters: [
				{ name: "latitude", in: "query", schema: { type: "number" } },
				{ name: "longitude", in: "query", schema: { type: "number" } },
				{ name: "radiusKm", in: "query", schema: { type: "number" } },
				{ name: "city", in: "query", schema: { type: "string" } },
				{ name: "minGuests", in: "query", schema: { type: "integer" } },
				{ name: "maxGuests", in: "query", schema: { type: "integer" } },
				{ name: "minPrice", in: "query", schema: { type: "number" } },
				{ name: "maxPrice", in: "query", schema: { type: "number" } },
				{ name: "petsAllowed", in: "query", schema: { type: "boolean" } },
				{ name: "smokingAllowed", in: "query", schema: { type: "boolean" } },
				{ name: "page", in: "query", schema: { type: "integer" } },
				{ name: "limit", in: "query", schema: { type: "integer" } },
				{ name: "checkIn", in: "query", schema: { type: "string" } },
				{ name: "checkOut", in: "query", schema: { type: "string" } },
				{ name: "flexibleDates", in: "query", schema: { type: "integer" } },
				{ name: "amenityIds", in: "query", schema: { type: "array", items: { type: "integer" } } },
			],
			responses: {
				"200": {
					description: "OK",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/SearchResults" } } },
						},
					},
				},
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
};
