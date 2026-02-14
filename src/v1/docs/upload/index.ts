import { components, buildErrorResponse } from "@src/v1/docs/common/schemas";

export const uploadPaths = {
	"/upload/presigned-url": {
		get: {
			summary: "Generate presigned S3 upload URL",
			parameters: [
				{ name: "fileKey", in: "query", required: true, schema: { type: "string" } },
				{ name: "contentType", in: "query", required: true, schema: { type: "string" } },
				{ name: "expiresIn", in: "query", schema: { type: "integer" } },
			],
			responses: {
				"200": { description: "OK", content: { "application/json": { schema: components.schemas.PresignedUrlResponse } } },
				"400": buildErrorResponse(["ERR_MISSING_FILE_KEY", "ERR_MISSING_CONTENT_TYPE", "ERR_MISSING_DEFAULT_EXPIRES_IN"]),
				"500": buildErrorResponse(["ERR_INTERNAL_SERVER"]),
			},
		},
	},
};
