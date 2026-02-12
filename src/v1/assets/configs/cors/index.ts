// Get allowed domains
const domains = process.env.ALLOWED_DOMAINS.split(',') || [];

// CORS options
export const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or same-origin requests)
        if (!origin) {
            return callback(null, true);
        }
        
        // Allow same-origin requests
        if (origin === process.env.BACKEND_URL || origin === process.env.FRONTEND_URL) {
            return callback(null, true);
        }
        
        // Allow requests from allowed domains
        if (domains.includes(origin)) {
            return callback(null, true);
        }
        
        // Allow localhost for development
        if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
            return callback(null, true);
        }
        
        callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    optionsSuccessStatus: 200,
};