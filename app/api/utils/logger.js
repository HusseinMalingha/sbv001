// defines a logger utility using pino
import pino from "pino";

// Create a pino logger instance with custom configuration
export const logger = pino({
  level: process.env.LOG_LEVEL || "info", // Set log level from environment variable or default to 'info'
  transport: {
    target: "pino-pretty", // Use pino-pretty for human-readable logs
    options: {
      colorize: true, // Enable colorized output
      translateTime: "SYS:standard", // Format timestamps in a standard way
      ignore: "pid,hostname", // Ignore pid and hostname in logs
    },
  },
});