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
import users from "@src/v1/routes/user";
import uploads from "@src/v1/routes/upload";
import listings from "@src/v1/routes/listing";
import search from "@src/v1/routes/search";
import amenities from "@src/v1/routes/amenity";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@src/v1/assets/configs/swagger";

// Import utils
import { connectToDB } from "@src/v1/assets/configs/db";
import { Headers } from "@src/v1/assets/configs/headers";
import { corsOptions } from "@src/v1/assets/configs/cors";
import { logger } from "@src/v1/assets/libs/logger-instance";
import { envValidate } from "@src/v1/assets/configs/env-validate";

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
      message: "Invalid JSON syntax in request body",
      error: err.message,
    });
  }
  next(err);
});

// 7. Routes (grouped logically)
app.use("/api/v1/", [users, uploads, listings, search, amenities]);

// Health check route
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

// 8. Error handlers (AFTER routes)

// Swagger Documentation
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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
        message: "Route not found",
      });
    }
  } else {
    // Return JSON for API requests
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  }
});

// 500 route
app.use((err, req, res, next) => {
  logger.error("Error at 500 => ", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// 9. Helper functions (BEFORE using them)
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

// 10. Event listeners and startup
export { app, server };

if (require.main === module) {
  startServerAsync();
  server.on("error", handleListenError);
  process.on("SIGINT", gracefulShutdown);
  process.on("SIGTERM", gracefulShutdown);
}
