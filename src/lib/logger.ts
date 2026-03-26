import winston from "winston";

const { combine, timestamp, json, colorize, printf } = winston.format;

// Custom format for local development
const consoleFormat = printf(({ level, message, timestamp, ...metadata }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(metadata).length > 0) {
        msg += ` ${JSON.stringify(metadata)}`;
    }
    return msg;
});

const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || "info",
    format: combine(
        timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        json()
    ),
    defaultMeta: { service: "palani-grand" },
    transports: [
        new winston.transports.Console({
            format: combine(
                colorize(),
                timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
                consoleFormat
            )
        })
    ]
});

// If in production, we could add file transports or cloud logging integrations here
// if (process.env.NODE_ENV === "production") {
//     logger.add(new winston.transports.File({ filename: "error.log", level: "error" }));
//     logger.add(new winston.transports.File({ filename: "combined.log" }));
// }

export default logger;
