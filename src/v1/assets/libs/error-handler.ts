import { Response } from "express";

export class ErrorHandler extends Error {
    // Properties
    public message: string;
    public error?: unknown;
    public statusCode: number;

    /**
     * Create an instance of the ErrorHandler class
     * @param {number} statusCode - Error status code
     * @param {string} message - Error message
     * @param {unknown} error - Error object
     */
    constructor(statusCode: number, message: string, error: unknown) {
        super();
        this.message = message;
        this.statusCode = statusCode;
        this.error = error ? error : [{}];
    }
}

/**
 * Handles errors by sending a standardized JSON response.
 * @param {ErrorHandler} param0 - An object containing error details:
 *   - statusCode: Numeric status code for the response.
 *   - message: Error message to be sent in the response.
 *   - error: Additional error details.
 * @param {Response | null} res - Express response object. If null or headers are already sent, no response is sent.
 * @returns {void}
 * This function sets the HTTP status code and sends a JSON object with `success`, `error`, and `message` fields.
 * If the status code is not provided or is invalid, it defaults to 500. If the response headers are already sent, the function does nothing.
 */

export const universalErrorHandler = ({ statusCode: code, message: errMsg, error: errDetails }: ErrorHandler, res: Response | null) => {
    // Set status
    const status = Number.isNaN(code) ? 500 : code;

    // Send error response
    if (res && !res.headersSent) {
        return res.status(status).json({
            success: false,
            error: errDetails ?? [{}],
            message: errMsg ?? "INTERNAL_SERVER_ERROR",
        });
    }
};
