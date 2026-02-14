import { Response } from "express";

/**
 * Specialized error object for HTTP responses.
 * Encapsulates an HTTP status code, a human-readable message, and optional error details.
 * Always use this class when propagating errors from controllers or libraries to produce
 * consistent, testable responses via universalErrorHandler.
 */
export class ErrorHandler extends Error {
    public message: string;
    public error?: unknown;
    public statusCode: number;

    /**
     * Create a new ErrorHandler.
     * @param statusCode - HTTP status code to return (defaults to 500 if invalid)
     * @param message - A concise error message or code identifier
     * @param error - Optional raw error details for diagnostics
     */
    constructor(statusCode: number, message: string, error?: unknown) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);
        this.name = "ErrorHandler";
        this.statusCode = typeof statusCode === "number" && !Number.isNaN(statusCode) ? statusCode : 500;
        this.message = message;
        this.error = error;
    }
}

/**
 * Sends a standardized JSON error response.
 * Safely derives status code and avoids sending duplicate headers.
 * Response shape:
 * {
 *   success: false,
 *   error: any[] | object,
 *   message: string
 * }
 * @param param0 - ErrorHandler containing statusCode, message, error
 * @param res - Express Response; if null or headers already sent, no action taken
 */
export const universalErrorHandler = ({ statusCode: code, message: errMsg, error: errDetails }: ErrorHandler, res: Response | null) => {
    const status = typeof code === "number" && !Number.isNaN(code) ? code : 500;

    if (res && !res.headersSent) {
        return res.status(status).json({
            success: false,
            code: errMsg ?? "ERR_INTERNAL_SERVER",
            error: errDetails ?? [{}],
        });
    }
};
