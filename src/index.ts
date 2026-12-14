import { ErrorHandler } from "@src/v1/libs/errorHandler";
// 1. Environment setup (FIRST) — load .env from project root (same for server and CLI)
import path from "path";
import * as dotenv from "dotenv";
const projectRoot = path.join(__dirname, "..");
dotenv.config({ path: path.join(projectRoot, ".env") });

// 2. External dependencies
import fs from "fs";
import http from "http";
import cors from "cors";
import express from "express";
import bodyParser from "body-parser";

// 3. Internal imports (routes, configs, utils)
import users from "@src/v1/routes/user.route";
import search from "@src/v1/routes/search.route";
import uploads from "@src/v1/routes/upload.route";
import listings from "@src/v1/routes/listing.route";
import amenities from "@src/v1/routes/amenity.route";

// Import utils
import { buildOpenApiSpec } from "@src/v1/docs";
import { connectToDB } from "@src/v1/config/db";
import { Headers } from "@src/v1/config/headers";
import { corsOptions } from "@src/v1/config/cors";
import { logger } from "@src/v1/libs/loggerInstance";
import { envValidate } from "@src/v1/config/envValidate";

// 4. Environment variables
const HOST = process.env.IP;
const PORT = parseInt(process.env.PORT);

// 5. Server setup
const app = express();
const server = http.createServer(app);

// 6. Middleware (in correct order)
app.use(cors(corsOptions));
app.use(Headers);

// Handle JSON requests
app.use(express.json({ limit: "10mb" }));

// Handle URL encoded requests
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

// JSON parsing error handler (must be AFTER express.json())
app.use((err, req, res, next) => {
	if (err instanceof SyntaxError && "body" in err) {
		logger.error("JSON parsing error => ", err.message);
		return res.status(400).json({
			success: false,
			code: "ERR_INVALID_JSON",
			error: err.message,
		});
	}
	next(err);
});

// 7. Routes (grouped logically)
app.use("/api/v1/", [users, uploads, listings, search, amenities]);

// 8. OpenAPI documentation route
app.get("/openapi.json", (req, res) => {
	const spec = buildOpenApiSpec();
	res.status(200).json(spec);
});

// 9. Swagger UI route
app.get("/api/v1/docs", (req, res) => {
	const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8"/>
        <title>Layali API Docs</title>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <link rel="shortcut icon" href="data:image/x-icon;," type="image/x-icon"/>
        <style>
          body { margin: 0; padding: 0; }
          .redoc-container { height: 100vh; }
        </style>
      </head>
      <body>
        <redoc spec-url="/openapi.json" class="redoc-container"></redoc>
        <script src="https://cdn.jsdelivr.net/npm/redoc@2/bundles/redoc.standalone.js"></script>
      </body>
    </html>
  `;
	res.status(200).type("html").send(html);
});

// 10. Health check route
app.get("/api/v1/health", (req, res) => {
	res.status(200).json({
		success: true,
		message: "Server is running",
		data: {
			host: HOST,
			port: PORT,
			uptime: process.uptime(),
			version: process.version,
			memoryUsage: process.memoryUsage(),
		},
	});
});

// 11. Error handlers (AFTER routes)

// 404 route - layali specific (with HTML template support)
app.use((req, res) => {
	// Check if the request accepts HTML
	if (req.accepts("html")) {
		// Read the 404 template
		const templatePath = path.join(process.cwd(), "templates/404.html");

		try {
			// Read the 404 template
			let template = fs.readFileSync(templatePath, "utf8");

			// Replace template variables
			const currentYear = new Date().getFullYear();
			template = template.replace(/{{LOGO_URL}}/g, process.env.LOGO_URL);
			template = template.replace(/{{COPY_YEAR}}/g, currentYear.toString());
			template = template.replace(/{{FRONTEND_URL}}/g, process.env.FRONTEND_URL);
			template = template.replace(/{{SUPPORT_EMAIL}}/g, process.env.SUPPORT_EMAIL);

			// Return the 404 page
			res.status(404).type("html").send(template);
		} catch (error) {
			logger.error("Error serving 404 page => ", error);
			// Fallback to JSON response
			res.status(404).json({
				success: false,
				code: "ROUTE_NOT_FOUND",
			});
		}
	} else {
		// Return JSON for API requests
		res.status(404).json({
			success: false,
			code: "ROUTE_NOT_FOUND",
		});
	}
});

// 500 route
app.use((err, req, res, next) => {
	if (res.headersSent) return next(err);
	if (err instanceof ErrorHandler && err.statusCode >= 400 && err.statusCode < 500) {
		return res.status(err.statusCode).json({ success: false, code: err.message });
	}
	logger.error("Unhandled request failure");
	return res.status(500).json({ success: false, code: "ERR_INTERNAL_SERVER" });
});

// 12. Helper functions (BEFORE using them)
/**
 * Handles the error that occurs when the server fails to start listening on a port or address.
 * @param error - The error object that contains information about the error.
 */
function handleListenError(error: NodeJS.ErrnoException) {
	const serverAddress = typeof PORT === "string" ? `Pipe ${PORT}` : `Port ${PORT}`;
	switch (error.code) {
		case "EACCES":
			logger.error(`${serverAddress} requires elevated privileges`);
			process.exit(1);
		case "EADDRINUSE":
			logger.error(`${serverAddress} is already in use`);
			process.exit(1);
		default:
			throw error;
	}
}

// Graceful shutdown
const gracefulShutdown = () => {
	logger.info("Received kill signal, shutting down gracefully");
	server.close(() => {
		logger.log("Closed out remaining connections");
		process.exit(0);
	});

	// Force close server after 10s
	setTimeout(() => {
		logger.log("Could not close connections in time, forcefully shutting down");
		process.exit(1);
	}, 10 * 1000);
};

/**
 * Starts the server asynchronously.
 * Connects to the database and starts the server if successful.
 * Logs an error message if the database connection fails.
 */
const startServerAsync = async () => {
	try {
		// Validate environment variables first
		envValidate();

		// Connect to the database
		await connectToDB();

		// Start the server
		server.listen(PORT, HOST, () => {
			// Log a message indicating that the server is ready
			logger.info(`🚀 Server ready at http://${HOST}:${PORT}`);
		});

		// Set server timeout 10 MINS
		server.setTimeout(10 * 60 * 1000);
	} catch (error) {
		// Log an error message if the database connection fails
		logger.error("Failed to start server => ", error);
		process.exit(1);
	}
};

// 13. Event listeners and startup
export { app, server };

// 14. Start the server if this file is run directly
if (require.main === module) {
	startServerAsync();
	server.on("error", handleListenError);
	process.on("SIGINT", gracefulShutdown);
	process.on("SIGTERM", gracefulShutdown);
}
