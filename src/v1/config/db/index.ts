import "reflect-metadata";
import { DataSource } from "typeorm";
import { logger } from "@src/v1/libs/loggerInstance";
import { getDataSourceOptions } from "./data-source-options";

// App uses this DataSource (no migrations on startup; run npm run migration:run for schema changes).
export const AppDataSource = new DataSource(getDataSourceOptions([]));

// Connect to the database
export const connectToDB = async () => {
  try {
    await AppDataSource.initialize();
    logger.info("Successfully connected to MySQL Database");
  } catch (error) {
    logger.error("Error connecting to MySQL Database", error);
    throw error;
  }
};

export const db = AppDataSource;
