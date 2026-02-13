import moment from "moment";
import Ajv, { Options, KeywordDefinition } from "ajv";

// ajv options
const options: Options = {
    allErrors: true,
    allowUnionTypes: true,
    coerceTypes: "array",
};

// define AJV instance
const ajv = new Ajv(options);

// Define a custom keyword for moment-based validation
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