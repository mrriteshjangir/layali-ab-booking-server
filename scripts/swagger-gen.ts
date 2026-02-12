import swaggerJsdoc from "swagger-jsdoc";
import fs from "fs";
import path from "path";

// Define options (duplicated from src/v1/assets/configs/swagger/index.ts to avoid import issues with aliases)
const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Layali Project API",
      version: "1.0.0",
      description: "API documentation for Layali Project",
      contact: {
        name: "API Support",
        email: "support@example.com",
      },
    },
    servers: [
      {
        url: "/api/v1",
        description: "V1 API server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/v1/routes/**/*.ts"], // Path to the API docs
};

const swaggerSpec = swaggerJsdoc(options);
const outputPath = path.join(__dirname, "../src/v1/assets/configs/swagger/swagger-output.json");

fs.writeFileSync(outputPath, JSON.stringify(swaggerSpec, null, 2));
console.log(`Swagger spec generated at ${outputPath}`);
