// Note: Authentication middleware for verifying JWT tokens
import jwt from "jsonwebtoken";
import { IRequest } from "@src/v1/interfaces";
import { JWT_SECRET } from "@src/v1/constants";
import { Response, NextFunction } from "express";
import { logger } from "@src/v1/libs/loggerInstance";
import { ErrorHandler, universalErrorHandler } from "@src/v1/libs/errorHandler";

/**
 * Verify JWT and attach decoded payload to req.userData.
 * Reads "Authorization: Bearer <token>", validates using JWT_SECRET,
 * and forwards on success; responds 401 on failure.
 * @param req - Express request
 * @param res - Express response
 * @param next - Next function
 */
export const verify = async (req: IRequest, res: Response, next: NextFunction) => {
    try {
        // Get the token from the request header
        const token = req.header("Authorization")?.split(" ")[1];
        if (!token) return res.status(401).json({ success: false, code: "AUTHENTICATION_FAILED" });

        // Verify the token
        jwt.verify(token, JWT_SECRET, (err: any, decoded: IRequest["userData"]) => {
            if (err) return res.status(401).json({ success: false, code: "AUTHENTICATION_FAILED" });

            // Cast the decoded JWT payload to the IRequest userData type
            req.userData = decoded as IRequest["userData"];

            // Pass the request to the next middleware only after successful verification
            next();
        });
    } catch (error) {
        logger.error("Error at token verify => ", error);

        // Handle the error
        if (!(error instanceof ErrorHandler)) error = new ErrorHandler(500, "ERR_INTERNAL_SERVER", error);
        universalErrorHandler(error as any, res);
    }
};
