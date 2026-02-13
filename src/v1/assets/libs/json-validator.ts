// External Libraries
import { ValidateFunction } from "ajv";
import { Response, NextFunction } from "express";
import { IRequest } from "@src/v1/assets/interface";
import { DEFAULT_LIMIT } from "@src/v1/assets/constants";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { ErrorHandler, universalErrorHandler } from "@src/v1/assets/libs/error-handler";

/*
 * Function to validate incoming request
 * @param ajvValidate - Ajv validator function
 * @param body - Request body
 * @param query - Request query
 **/
export const isReqValidInside = (ajvValidate: ValidateFunction<unknown>, body: any, query: any) => {
    try {
        // Initialize errors array
        let errors = [];

        // Validate incoming request body
        const valid = ajvValidate(body);
        if (!valid) errors = ajvValidate.errors;

        // If not required keys are present in the request body, push error
        if ((ajvValidate.schema as any).not?.required) {
            // Get all keys from the request body
            const keys = Object.keys(body);

            // Get the schema validator
            const validator = ajvValidate.schema as any;

            // Get all not required keys from the schema
            const notRequired: Array<string> = validator.not.required;

            // If any of the keys which are not required are present in the request body, push error
            for (let i = 0; i < keys.length; i++) {
                if (notRequired.includes(keys[i])) {
                    errors.push({
                        keyword: "required",
                        instancePath: "body",
                        schemaPath: "#/required",
                        params: {},
                        message: `${keys[i]} should not be present`,
                    });
                    break;
                }
            }
        }

        // If limit is greater than default limit, push
        if (Number(query.limit) > DEFAULT_LIMIT) {
            errors.push({
                keyword: "required",
                instancePath: "query",
                schemaPath: "#/required",
                params: {},
                message: `limit should be less than or equal to ${DEFAULT_LIMIT}`,
            });
        }

        // Return validation result
        return {
            errors: errors,
            isValid: errors.length === 0,
            msgObj: errors.length === 0 ? null : { success: false, error: errors, message: "ERR_INVALID_INPUT" },
        };
    } catch (error) {
        // Log error
        logger.error("Error in isReqValidInside => ", error);

        // Return error result
        return {
            errors: [{ message: "Validation error occurred" }],
            isValid: false,
            msgObj: { success: false, error: [{ message: "Validation error occurred" }], message: "ERR_INVALID_INPUT" },
        };
    }
};

/*
 * Middleware to validate incoming request
 * @param ajvValidate - Ajv validator function
 **/
export const isReqValid = (ajvValidate: ValidateFunction<unknown>, source: "body" | "query" = "body") => {
    return (req: IRequest, res: Response, next: NextFunction) => {
        try {
            const dataToValidate = source === "query" ? req.query : req.body;
            const validationResult = isReqValidInside(ajvValidate, dataToValidate, req.query);
            if (!validationResult.isValid) throw new ErrorHandler(400, "ERR_INVALID_INPUT", validationResult.errors);

            // If validation is successful, move to next middleware
            next();
        } catch (err) {
            universalErrorHandler(err, res);
        }
    };
};
