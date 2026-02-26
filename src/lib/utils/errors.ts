/**
 * Custom Error Classes
 *
 * Structured error types for consistent error handling across
 * the application. Each error type carries an HTTP status code
 * and error code for API responses.
 */

/**
 * Base application error with HTTP status code and error code.
 * All custom errors extend this class.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = "INTERNAL_ERROR",
    isOperational: boolean = true,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Authentication error (401 Unauthorized).
 * Thrown when a request lacks valid authentication credentials.
 */
export class AuthError extends AppError {
  constructor(message: string = "Authentication required") {
    super(message, 401, "AUTH_ERROR");
  }
}

/**
 * Validation error (400 Bad Request).
 * Thrown when request data fails validation.
 * Optionally carries field-level error details.
 */
export class ValidationError extends AppError {
  public readonly fieldErrors: Record<string, string[]>;

  constructor(
    message: string = "Validation failed",
    fieldErrors: Record<string, string[]> = {},
  ) {
    super(message, 400, "VALIDATION_ERROR");
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Not found error (404).
 * Thrown when a requested resource does not exist.
 */
export class NotFoundError extends AppError {
  public readonly resource: string;

  constructor(resource: string, id?: string) {
    const message = id
      ? `${resource} with ID "${id}" not found`
      : `${resource} not found`;
    super(message, 404, "NOT_FOUND");
    this.resource = resource;
  }
}

/**
 * Provider error (502 Bad Gateway).
 * Thrown when an external provider (Gmail, Outlook, LLM) fails.
 */
export class ProviderError extends AppError {
  public readonly provider: string;
  public readonly originalError?: Error;

  constructor(provider: string, message: string, originalError?: Error) {
    super(`${provider}: ${message}`, 502, "PROVIDER_ERROR");
    this.provider = provider;
    this.originalError = originalError;
  }
}

/**
 * Rate limit error (429 Too Many Requests).
 * Thrown when the user or provider rate limit is exceeded.
 */
export class RateLimitError extends AppError {
  public readonly retryAfterMs: number;

  constructor(retryAfterMs: number, message: string = "Rate limit exceeded") {
    super(message, 429, "RATE_LIMIT");
    this.retryAfterMs = retryAfterMs;
  }
}

/**
 * Forbidden error (403).
 * Thrown when the user lacks permission for the requested action.
 */
export class ForbiddenError extends AppError {
  constructor(message: string = "Permission denied") {
    super(message, 403, "FORBIDDEN");
  }
}

/**
 * Format an AppError (or unknown error) into a consistent API error response.
 */
export function formatErrorResponse(error: unknown): {
  error: {
    message: string;
    code: string;
    statusCode: number;
    fieldErrors?: Record<string, string[]>;
  };
} {
  if (error instanceof ValidationError) {
    return {
      error: {
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        fieldErrors: error.fieldErrors,
      },
    };
  }

  if (error instanceof AppError) {
    return {
      error: {
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
      },
    };
  }

  return {
    error: {
      message: "An unexpected error occurred",
      code: "INTERNAL_ERROR",
      statusCode: 500,
    },
  };
}
