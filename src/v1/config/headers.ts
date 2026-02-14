import { logger } from "@src/v1/libs/loggerInstance";

// Set headers for CORS
export const Headers = (req, res, next) => {
    try {
        // Get origin
        const origin = req.headers.origin;

        // Get allowed domains
        const domains = process.env.ALLOWED_DOMAINS?.split(",") || [];

        // Set headers, if origin is allowed
        if (origin && domains.includes(origin)) res.setHeader("Access-Control-Allow-Origin", origin);

        // Set other headers
        res.setHeader("Access-Control-Allow-Methods", "POST, GET, PUT, DELETE, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "X-Requested-With, X-HTTP-Method-Override, Content-Type, Accept");

        // Security Headers
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("X-Frame-Options", "DENY");
        res.setHeader("X-XSS-Protection", "1; mode=block");
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
        res.setHeader(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com; img-src 'self' data: https:; font-src 'self' data: https://cdn.tailwindcss.com;"
        );
        res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
        res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

        // Handle preflight requests
        if (req.method === "OPTIONS") {
            res.setHeader("Access-Control-Max-Age", "86400");
            return res.status(204).end();
        }

        // Next middleware
        next();
    } catch (error) {
        logger.error("Error in Headers middleware => ", error);
        next();
    }
};
