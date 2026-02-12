import { Request, Response, NextFunction } from "express";
import { logger } from "@src/v1/assets/libs/logger-instance";

// In-memory store for rate limiting (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limit configuration interface
interface RateLimitConfig {
    windowMs: number;
    message?: string;
    maxRequests: number;
}

/**
 * Rate limiting middleware
 * @param config - Rate limiting configuration
 * @returns Express middleware function
 */
export const rateLimiter = (config: RateLimitConfig) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const key = req.ip || "unknown";
            const now = Date.now();

            // Get existing rate limit data
            const existing = rateLimitStore.get(key);

            if (existing && now < existing.resetTime) {
                // Within window, check count
                if (existing.count >= config.maxRequests) {
                    logger.warn(`Rate limit exceeded for IP: ${key}`);
                    return res.status(429).json({
                        success: false,
                        message: config.message || "Too many requests, please try again later.",
                        retryAfter: Math.ceil((existing.resetTime - now) / 1000),
                    });
                }

                // Increment count
                existing.count++;
            } else {
                // New window or expired
                rateLimitStore.set(key, {
                    count: 1,
                    resetTime: now + config.windowMs,
                });
            }

            // Set rate limit headers
            res.setHeader("X-RateLimit-Limit", config.maxRequests);
            res.setHeader("X-RateLimit-Remaining", config.maxRequests - (existing?.count || 1));
            res.setHeader("X-RateLimit-Reset", Math.ceil((existing?.resetTime || now + config.windowMs) / 1000));

            // Call the next middleware
            next();
        } catch (error) {
            // Log the error
            logger.error("Error in rate limiter => ", error);

            // Call the next middleware
            next();
        }
    };
};

// Predefined rate limit configurations
export const rateLimitConfigs = {
    // Strict rate limiting for authentication endpoints
    auth: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        maxRequests: 5,
        message: "Too many authentication attempts, please try again later.",
    },

    // General API rate limiting
    api: {
        windowMs: 60 * 1000, // 1 minute
        maxRequests: 100,
        message: "Too many requests, please try again later.",
    },

    // File upload rate limiting
    upload: {
        windowMs: 60 * 1000, // 1 minute
        maxRequests: 10,
        message: "Too many file uploads, please try again later.",
    },

    // OTP rate limiting
    otp: {
        windowMs: 60 * 60 * 1000, // 1 hour
        maxRequests: 3,
        message: "Too many OTP requests, please try again later.",
    },
};

// Clean up expired entries every hour
setInterval(
    () => {
        const now = Date.now();
        for (const [key, data] of rateLimitStore.entries()) {
            if (now > data.resetTime) {
                rateLimitStore.delete(key);
            }
        }
    },
    60 * 60 * 1000
);
