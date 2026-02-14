import { userPaths } from "@src/v1/docs/user";
import { uploadPaths } from "@src/v1/docs/upload";
import { searchPaths } from "@src/v1/docs/search";
import { listingPaths } from "@src/v1/docs/listing";
import { amenityPaths } from "@src/v1/docs/amenity";
import { components } from "@src/v1/docs/common/schemas";

/**
 * Builds the OpenAPI specification for the API.
 * @returns The OpenAPI specification object.
 */
export function buildOpenApiSpec() {
	const servers = [{ url: "/api/v1" }];
	const paths = {
		...userPaths,
		...listingPaths,
		...searchPaths,
		...amenityPaths,
		...uploadPaths,
		"/health": {
			get: { summary: "Health check", responses: { "200": { description: "OK", content: { "application/json": { schema: { type: "object" } } } } } },
		},
	};

	return {
		openapi: "3.1.0",
		info: { title: "Layali Project API", version: "1.0.0", description: "API reference for Layali booking backend" },
		servers,
		components,
		paths,
	};
}
