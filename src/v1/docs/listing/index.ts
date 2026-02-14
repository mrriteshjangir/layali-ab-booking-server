import { components, buildErrorResponse } from "@src/v1/docs/common/schemas";

export const listingPaths = {
	"/listing": {
		post: {
			security: [{ bearerAuth: [] }],
			summary: "Create listing",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.CreateListingRequest } } },
			responses: {
				"201": {
					description: "Created",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/Listing" } } },
						},
					},
				},
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/listing/{id}": {
		get: {
			summary: "Get listing details",
			parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
			responses: {
				"200": {
					description: "OK",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/Listing" } } },
						},
					},
				},
				"404": buildErrorResponse(["ERR_LISTING_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/listing/{id}/availability": {
		get: {
			summary: "Get availability",
			parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
			responses: {
				"200": {
					description: "OK",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, data: { type: "array", items: { $ref: "#/components/schemas/Availability" } } } },
						},
					},
				},
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/listing/{id}/amenities": {
		put: {
			summary: "Update amenities",
			requestBody: { required: true, content: { "application/json": { schema: components.schemas.UpdateAmenitiesRequest } } },
			parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
			responses: {
				"200": {
					description: "OK",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, data: { $ref: "#/components/schemas/Listing" } } },
						},
					},
				},
				"400": buildErrorResponse(["ERR_INVALID_INPUT"]),
				"404": buildErrorResponse(["ERR_LISTING_NOT_FOUND"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
	"/listing/{id}/sync-calendar": {
		post: {
			security: [{ bearerAuth: [] }],
			summary: "Sync calendar",
			parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
			responses: {
				"200": {
					description: "OK",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, blockedCount: { type: "integer" } } },
						},
					},
				},
				"401": buildErrorResponse(["AUTHENTICATION_FAILED"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
};
