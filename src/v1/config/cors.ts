// Permit only explicitly configured origins (plus loopback in development).
const domains = (process.env.ALLOWED_DOMAINS ?? "").split(",").map(value => value.trim()).filter(Boolean);

export const corsOptions = {
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (origin === process.env.BACKEND_URL || origin === process.env.FRONTEND_URL || domains.includes(origin)) {
            return callback(null, true);
        }
        if (process.env.NODE_ENV === "development") {
            try {
                const url = new URL(origin);
                if (["http:", "https:"].includes(url.protocol) && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
                    return callback(null, true);
                }
            } catch {
                // Invalid origins are rejected below.
            }
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    optionsSuccessStatus: 200,
};
