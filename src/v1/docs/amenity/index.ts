import { components, buildErrorResponse } from "@src/v1/docs/common/schemas";

export const amenityPaths = {
	"/amenities": {
		get: {
			summary: "Get amenities",
			responses: {
				"200": {
					description: "OK",
					content: {
						"application/json": {
							schema: { type: "object", properties: { success: { type: "boolean" }, data: { type: "array", items: { $ref: "#/components/schemas/Amenity" } } } },
						},
					},
				},
        "500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
};
