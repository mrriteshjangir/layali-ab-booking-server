// Import DB OPS
import { findOne } from "@src/v1/db-operations";

// Import logger
import { logger } from "@src/v1/assets/libs/logger-instance";

// Import ErrorHandler
import { ErrorHandler } from "@src/v1/assets/libs/error-handler";

// Make response
export const makeResponse = (nAlias: string, mAlias: string) => {
    try {
        return { message: `${mAlias} with this ${nAlias} already exists.` };
    } catch (error) {
        logger.error("Error in makeResponse for duplicates => ", error);
        return { message: "Duplicate record found." };
    }
};

/**
 * Find duplicate records in a model based on specified fields
 * @param {any} model - The Mongoose model to search for duplicates
 * @param {Array<{field: string, value: any, nAlias: string, mAlias: string}>} fields - Array of field objects to check for duplicates
 *   - field: The field name to check in the model
 *   - value: The value to search for
 *   - nAlias: Alias name for the field in error message
 *   - mAlias: Alias name for the model in error message
 * @param {Object} cFilter - Additional custom filter criteria to apply when searching for duplicates
 * @param {string} id - Document ID to exclude from duplicate check (used when update=true)
 * @param {boolean} update - Flag indicating if this is an update operation (default: false)
 * @returns {Promise<{success: boolean, duplicates?: Array<{message: string}>, code?: string}>}
 *   - success: true if no duplicates found, false if duplicates exist
 *   - duplicates: Array of error messages if duplicates found
 *   - code: Error code "ERR_DUPLICATION" if duplicates found
 * @example
 * // Check for duplicate email in User model
 * const result = await findDuplicate(
 *   UserModel,
 *   [{ field: 'email', value: 'user@example.com', nAlise: 'email', mAlise: 'User' }],
 *   { isActive: true },
 *   'user123',
 *   true
 * );
 */
export const findDuplicate = async (model: any, fields?: any[], cFilter: Object = {}, id?: string, update: boolean = false): Promise<{ success: boolean; duplicates?: Array<{ message: string; }>; code?: string; }> => {
    try {
        // Check if fields are empty (return success)
        if (!fields || !fields.length) return { success: true };

        // Check if model, and ID are valid
        if (!model || (update && !id)) throw new ErrorHandler(400, "Error", "Invalid model or ID");

        // Check if fields are empty
        const duplicates = await Promise.all(
            fields.map(async (document: any) => {
                // Extract document
                const { field, value, nAlias, mAlias } = document;

                // Use plain value for MySQL (case-insensitive match for email via lowercase)
                const searchValue =
                    typeof value === "string" && field === "email"
                        ? value.toLowerCase().trim()
                        : value;

                // Find duplicate
                const { success, doc } = await findOne(model, { [field]: searchValue, ...cFilter }, { _id: 1 } as any, [], { lean: true });

                // Check if duplicate exists
                if (success) {
                    if (doc && Object.keys(doc).length) {
                        if (!update) return makeResponse(nAlias, mAlias);
                        if (update && String(doc.id) !== String(id)) return makeResponse(nAlias, mAlias);
                        else return false;
                    }
                } else {
                    return false;
                }
            })
        );

        // Check if duplicates exist , if not return success
        if (!duplicates.some((item) => item)) return { success: true };

        // Filter out only valid duplicate objects and return error
        const filteredDuplicates = duplicates.filter((item): item is { message: string } => Boolean(item));
        return { success: false, duplicates: filteredDuplicates, code: "ERR_DUPLICATION" };
    } catch (error) {
        logger.error("Error at findDuplicate => ", error);
        throw error;
    }
};
