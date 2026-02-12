import { Router } from "express";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { generatePresignedUploadUrl } from "@src/v1/assets/file-handler";
import { ErrorHandler, universalErrorHandler } from "@src/v1/assets/libs/error-handler";

// Router Initialization
const router = Router();

// API : To generate a presigned URL for an S3 object
/**
 * @swagger
 * /upload/presigned-url:
 *   get:
 *     summary: Generate a presigned URL for S3 upload
 *     tags: [Upload]
 *     parameters:
 *       - in: query
 *         name: fileKey
 *         required: true
 *         schema:
 *           type: string
 *         description: The key (path) of the file in S3
 *       - in: query
 *         name: contentType
 *         required: true
 *         schema:
 *           type: string
 *         description: The MIME type of the file
 *       - in: query
 *         name: expiresIn
 *         schema:
 *           type: integer
 *         description: Expiration time in seconds
 *     responses:
 *       200:
 *         description: Presigned URL generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: string
 *                   description: The presigned URL
 *       400:
 *         description: Missing parameters
 *       500:
 *         description: Internal server error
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
