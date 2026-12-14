import { DataSourceOptions } from "typeorm";
import { MysqlConnectionOptions } from "typeorm/driver/mysql/MysqlConnectionOptions";
import { User, OTP, UserFcmToken, Listing, Location, Image, Availability, CalendarSync, Amenity } from "../../entities";

// Get data source options for TypeORM
export function getDataSourceOptions(migrations: string[] = []): DataSourceOptions {
    return {
        type: "mysql",
        host: process.env.MYSQL_HOST,
        port: parseInt(process.env.MYSQL_PORT),
        username: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DB_NAME,
        synchronize: process.env.NODE_ENV === "development" && process.env.DB_SYNC === "true", // Explicit local opt-in only
        logging: process.env.NODE_ENV === "development",
        entities: [User, OTP, UserFcmToken, Listing, Location, Image, Availability, CalendarSync, Amenity],
        migrations: migrations,
        subscribers: [],
        legacySpatialSupport: false,
    } as MysqlConnectionOptions;
}
