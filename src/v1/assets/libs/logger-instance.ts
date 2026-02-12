import moment from "moment";

// Logger instance
const logger = {
    success: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[32m (%s) %s \x1b[0m`, // Green text
            Date,
            messages.join(" ")
        );
    },
    log: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[37m (%s) %s \x1b[0m`, // White text
            Date,
            messages.join(" ")
        );
    },
    warn: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[33m (%s) %s \x1b[0m`, // Yellow text
            Date,
            messages.join(" ")
        );
    },
    error: function (...messages: any[]) {
        const Date = moment().format("DD-MM-YY hh:mm:ss A");
        console.log(
            `\x1b[31m (%s) %s \x1b[0m`, // Red text
            Date,
            messages.join(" ")
        );
    },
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
