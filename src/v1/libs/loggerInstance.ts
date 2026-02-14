import moment from "moment";

/**
 * Colored console logger with timestamp.
 * Provides success, log, warn, error, info methods for consistent logging.
 */
const logger = {
    /**
     * Log success messages in green.
     * @param messages - Values to log
     */
    success: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[32m (%s) %s \x1b[0m`, // Green text
            Date,
            messages.join(" ")
        );
    },
    /**
     * Log general messages in white.
     * @param messages - Values to log
     */
    log: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[37m (%s) %s \x1b[0m`, // White text
            Date,
            messages.join(" ")
        );
    },
    /**
     * Log warnings in yellow.
     * @param messages - Values to log
     */
    warn: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[33m (%s) %s \x1b[0m`, // Yellow text
            Date,
            messages.join(" ")
        );
    },
    /**
     * Log errors in red.
     * @param messages - Values to log
     */
    error: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[31m (%s) %s \x1b[0m`, // Red text
            Date,
            messages.join(" ")
        );
    },
    /**
     * Log info in cyan.
     * @param messages - Values to log
     */
    info: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[36m (%s) %s \x1b[0m`, // Cyan text
            Date,
            messages.join(" ")
        );
    },
};

export { logger };
