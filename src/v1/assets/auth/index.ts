// Note: Authentication middleware for verifying JWT tokens
import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import { IRequest } from "@src/v1/assets/interface";
import { JWT_SECRET } from "@src/v1/assets/constants";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { ErrorHandler, universalErrorHandler } from "@src/v1/assets/libs/error-handler";

/**
 * Authentication middleware for verifying JWT tokens
 * @param {IRequest} req Express request object
 * @param {Response} res Express response object
 * @param {NextFunction} next Express next function
 * @description
 * This middleware verifies the JWT token from the request headers and
 * assigns the decoded JWT payload to the `req.userData` property.
 * If verification fails, it sends a 401 response with a JSON error message
 * containing the code and message.
 **/
export const verify = async (req: IRequest, res: Response, next: NextFunction) => {
    try {
        // Get the token from the request header
        const token = req.header("Authorization")?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "AUTHENTICATION_FAILED", code: 420 });

        // Verify the token
        jwt.verify(token, JWT_SECRET, (err: any, decoded: IRequest["userData"]) => {
            if (err) return res.status(401).json({ message: "AUTHENTICATION_FAILED", code: 420 });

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
