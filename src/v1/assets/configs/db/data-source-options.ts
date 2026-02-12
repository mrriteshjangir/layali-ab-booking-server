import { DataSourceOptions } from "typeorm";
import { User, OTP, UserFcmToken } from "../../../entities";

/**
 * Shared TypeORM options for DB connection and entities.
 * Used by both the app (index.ts) and the CLI (data-source.ts).
 * Relative imports so CLI (ts-node) works without tsconfig-paths.
 */
export function getDataSourceOptions(migrations: string[] = []): DataSourceOptions {
  return {
    type: "mysql",
    host: process.env.MYSQL_HOST,
    port: parseInt(process.env.MYSQL_PORT, 10),
    username: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB_NAME,
    synchronize: false,
    logging: process.env.DB_LOGGING === "true",
    entities: [User, OTP, UserFcmToken],
    migrations,
    subscribers: [],
    extra: {
      connectionLimit: 10,
      idleTimeout: 60000,
    },
  };
}
