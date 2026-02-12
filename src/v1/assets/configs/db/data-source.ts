/**
 * DataSource for TypeORM CLI only (migration:run, migration:revert).
 * Run: npm run migration:run
 * Same connection config as the app; this file adds the migrations list for the CLI.
 * Loads .env from project root (same as the server).
 */
import path from "path";
import dotenv from "dotenv";

const projectRoot = path.join(__dirname, "../../../../..");
dotenv.config({ path: path.join(projectRoot, ".env") });

import { DataSource } from "typeorm";
import { getDataSourceOptions } from "./data-source-options";
const migrationsDir = path.join(__dirname, "../../../migrations");
const migrations = [path.join(migrationsDir, "1730000000000-InitialSchema.ts")];

/**
 * DataSource for TypeORM CLI only (migration:run, migration:revert).
 * Run: npm run migration:run
 * Same connection config as the app; this file adds the migrations list for the CLI.
 */
export default new DataSource(getDataSourceOptions(migrations));
