import swaggerJsdoc from "swagger-jsdoc";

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

let swaggerSpec: object;

if (process.env.NODE_ENV === "production") {
  try {
    // In production, require the generated JSON file
    // Using require ensures webpack bundles it if it sees this path
    swaggerSpec = require("./swagger-output.json");
  } catch (error) {
    console.error("Failed to load swagger-output.json, falling back to runtime generation", error);
    swaggerSpec = swaggerJsdoc(options);
  }
} else {
  // In development, generate at runtime to support hot reloading of comments
  swaggerSpec = swaggerJsdoc(options);
}

export { swaggerSpec };
