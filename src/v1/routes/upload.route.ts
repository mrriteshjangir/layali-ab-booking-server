import { Router } from "express";
import { logger } from "@src/v1/libs/loggerInstance";
import { generatePresignedUploadUrl } from "@src/v1/helpers/file";
import { ErrorHandler, universalErrorHandler } from "@src/v1/libs/errorHandler";

/**
 * Upload routes.
 * Provides presigned S3 upload URL generation for client-side direct uploads.
 */
const router = Router();

/**
 * Generate a presigned S3 upload URL.
 * Query: fileKey, contentType, expiresIn? (uses default from env if missing).
 */
router.get("/upload/presigned-url", async (req, res) => {
  try {
    // Get the query parameters
    const { fileKey, expiresIn, contentType } = req.query;

    // Check if the file key or content type is missing
    if (!fileKey) return res.status(400).json({ success: false, code: "ERR_MISSING_FILE_KEY" });
    if (!contentType) return res.status(400).json({ success: false, code: "ERR_MISSING_CONTENT_TYPE" });

    // Get the default expires in
    const DefaultExpiresIn = process?.env?.AWS_PRESIGNED_URL_EXPIRES_IN;
    if (!DefaultExpiresIn) return res.status(400).json({ success: false, code: "ERR_MISSING_DEFAULT_EXPIRES_IN" });

    // Generate a presigned URL for an S3 object
    const url = await generatePresignedUploadUrl({
      fileKey: fileKey as string,
      contentType: contentType as string,
      expiresIn: Number(expiresIn || DefaultExpiresIn),
    });

    // Return the result
    res.status(200).json({ success: true, data: url });
  } catch (error) {
    // Log the error
    logger.error("Error at presignedUrl => ", error);

    // Handle the error
    if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
    universalErrorHandler(error as any, res);
  }
});

// Export Upload Router
export default router;
