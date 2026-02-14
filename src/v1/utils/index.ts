import { logger } from "@src/v1/libs/loggerInstance";

/**
 * Generate a random string of the specified length using a provided character set.
 * Use for lightweight IDs or suffixes where cryptographic quality is not required.
 * @param length - Desired output length (>= 1)
 * @param chars - Character set to sample from (defaults to lowercase a–z)
 * @returns Random string of length `length`
 */
export const generateRandomChars = (length: number, chars = "abcdefghijklmnopqrstuvwxyz") => {
  try {
    let result = "";
    for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
  } catch (error) {
    logger.error("Error generating random characters => ", error);
    return "default";
  }
};

/**
 * Generate an uppercase identifier composed of a prefix and a random part.
 * Intended for human-readable IDs (e.g., EOTP_ABCDEFG) rather than secure tokens.
 * @param prefix - Leading tag (e.g., EOTP)
 * @param length - Random segment length (number of characters)
 * @returns Uppercase string in the format PREFIX_RANDOM
 */
export const geneRandStrWithPrefix = async (prefix: string, length: number) => {
  try {
    const randomString = generateRandomChars(length);
    return `${prefix}_${randomString}`.toUpperCase();
  } catch (error) {
    logger.error("Error generating random string with prefix => ", error);
    throw new Error("Failed to generate random string with prefix");
  }
};
