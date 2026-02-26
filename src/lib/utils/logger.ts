/**
 * Structured Logger
 *
 * Provides a structured logging interface with log levels and
 * JSON-formatted output. In production, logs should be shipped
 * to a log aggregation service (e.g., Datadog, Logflare).
 *
 * Log levels: debug < info < warn < error
 */

/** Supported log levels */
export type LogLevel = "debug" | "info" | "warn" | "error";

/** Structured log context (arbitrary key-value pairs) */
export type LogContext = Record<string, unknown>;

/** Numeric ordering of log levels for filtering */
const LOG_LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/** Current minimum log level — reads from LOG_LEVEL env var */
const currentLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) ?? "info";

/**
 * Check if a message at the given level should be logged.
 */
function shouldLog(level: LogLevel): boolean {
  return LOG_LEVEL_ORDER[level] >= LOG_LEVEL_ORDER[currentLevel];
}

/**
 * Format and output a structured log entry.
 */
function writeLog(
  level: LogLevel,
  message: string,
  context?: LogContext,
): void {
  if (!shouldLog(level)) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };

  // TODO: In production, write JSON to stdout for log aggregation
  // TODO: In development, use a more human-readable format
  // TODO: Consider using a proper logging library (pino, winston) for features
  //       like log rotation, async writes, and transport plugins

  const output = JSON.stringify(entry);

  switch (level) {
    case "error":
      console.error(output);
      break;
    case "warn":
      console.warn(output);
      break;
    case "debug":
      console.debug(output);
      break;
    default:
      console.log(output);
  }
}

/**
 * Structured logger instance.
 *
 * @example
 * ```ts
 * import { log } from "@/lib/utils/logger";
 *
 * log.info("User logged in", { userId: "123", ip: "192.168.1.1" });
 * log.error("Sync failed", { accountId: "456", error: err.message });
 * log.debug("Cache hit", { key: "user:123:profile" });
 * ```
 */
export const log = {
  /** Log a debug message (development/troubleshooting) */
  debug(message: string, context?: LogContext): void {
    writeLog("debug", message, context);
  },

  /** Log an informational message (normal operations) */
  info(message: string, context?: LogContext): void {
    writeLog("info", message, context);
  },

  /** Log a warning (something unexpected but not critical) */
  warn(message: string, context?: LogContext): void {
    writeLog("warn", message, context);
  },

  /** Log an error (something went wrong) */
  error(message: string, context?: LogContext): void {
    writeLog("error", message, context);
  },
};

export default log;
