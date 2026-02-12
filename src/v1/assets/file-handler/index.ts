// Dependencies
import { logger } from "@src/v1/assets/libs/logger-instance";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PutObjectCommand, DeleteObjectCommand, S3Client, HeadObjectCommand } from "@aws-sdk/client-s3";

// Create an S3 client
const s3Client = new S3Client({ region: process.env.AWS_REGION });

/**
 * Delete a file from AWS S3 bucket
 * @param fileKey - S3 key of the file to delete
 */
export const deleteFileFromS3 = async (fileKey: string | null | undefined): Promise<void> => {
  // If file key is not provided, return early
  if (!fileKey) return;

  const bucketParams = {
    Key: fileKey,
    Bucket: process.env.AWS_BUCKET_NAME,
  };

  try {
    await s3Client.send(new DeleteObjectCommand(bucketParams));
    logger.info("File deleted from S3 => " + fileKey);
  } catch (err) {
    logger.error("Error deleting file from S3 => ", err);
  }
};

/**
 * Upload a file to AWS S3 bucket
 * @param fileContent - File path (string) or Buffer to upload
 * @param fileKey - S3 key where file will be stored
 * @param contentType - MIME type of the file
 * @returns Promise with success status
 */
export const uploadFileToS3 = (
  fileContent: string | Buffer,
  fileKey: string,
  contentType: string
): Promise<{
  success: boolean;
  error?: any;
}> => {
  return new Promise((resolve, reject) => {
    try {
      // Read the file if it's a path string, otherwise use the buffer directly
      const fileBuffer = typeof fileContent === "string" ? require("fs").readFileSync(fileContent) : fileContent;

      // Upload file to AWS S3
      const uploadParams = {
        Key: fileKey,
        Body: fileBuffer,
        ACL: "public-read",
        ContentType: contentType,
        Bucket: process.env.AWS_BUCKET_NAME,
      };

      // Upload file to S3
      s3Client
        .send(new PutObjectCommand(uploadParams as any))
        .then((uploadResult) => {
          if (uploadResult) resolve({ success: true });
          else reject({ success: false });
        })
        .catch((error) => {
          logger.error("Error uploading file to S3 => ", error);
          reject({ success: false, error });
        })
        .finally(() => {
          // Delete local file if it was provided as a path
          if (typeof fileContent === "string") {
            try {
              require("fs").unlinkSync(fileContent);
            } catch (err) {
              logger.error("Error deleting local file after upload => ", err);
            }
          }
        });
    } catch (error) {
      logger.error("Error reading/uploading file to S3 => ", error);
      reject({ success: false, error });
    }
  });
};

/**
 * Check if a file exists in AWS S3 bucket
 * @param fileKey - S3 key of the file to check
 * @returns Promise<boolean> - true if file exists, false otherwise
 */
export const checkS3FileExists = async (fileKey: string): Promise<boolean> => {
  const params = {
    Key: fileKey,
    Bucket: process.env.AWS_BUCKET_NAME,
  };

  try {
    await s3Client.send(new HeadObjectCommand(params));
    return true;
  } catch (error: any) {
    if (error.name === "NotFound") return false;
    logger.error("Error checking file existence in S3 => ", error);
    return false;
  }
};

/**
 * Generate a presigned URL for uploading a file directly to S3
 * @param fileKey - S3 key where the file will be uploaded
 * @param expiresIn - URL expiration time in seconds
 * @param contentType - MIME type of the file to upload
 * @returns Promise<string> - Presigned upload URL
 */
export const generatePresignedUploadUrl = async ({
  fileKey,
  expiresIn,
  contentType,
}: {
  fileKey: string;
  expiresIn: number;
  contentType: string;
}): Promise<string> => {
  try {
    // Create a command to put an object in S3
    const command = new PutObjectCommand({
      Key: fileKey,
      ContentType: contentType,
      Bucket: process.env.AWS_BUCKET_NAME,
    });

    // Generate a presigned URL for uploading
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });

    return signedUrl;
  } catch (error) {
    logger.error("Error generating presigned upload URL => ", error);
    throw error;
  }
};
