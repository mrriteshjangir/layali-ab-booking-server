import moment from "moment";
import Ajv, { Options, KeywordDefinition } from "ajv";

/**
 * Ajv configuration options.
 * Enables allErrors, union types, and coercion for arrays.
 */
const options: Options = {
    allErrors: true,
    allowUnionTypes: true,
    coerceTypes: "array",
};

/**
 * Shared Ajv instance used across validators.
 */
const ajv = new Ajv(options);

/**
 * Custom Ajv keyword 'moment' to validate ISO-8601 date strings using moment.
 */
const momentKeyword: KeywordDefinition = {
    // Keyword name
    type: "string",
    keyword: "moment",

    // Validate the data
    validate: (schema: boolean, data: string) => {
        if (!schema) return true;
        return moment(data, moment.ISO_8601, true).isValid();
    },

    // Errors
    errors: false,
};

// Add the custom keyword to Ajv
ajv.addKeyword(momentKeyword);

// Export the Ajv instance
export { ajv as ajvInstance };
