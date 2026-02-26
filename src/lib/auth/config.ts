/**
 * Authentication Configuration
 *
 * Central configuration for all auth-related constants including
 * JWT settings, cookie configuration, and session parameters.
 */

// TODO: Validate that required environment variables are set at startup
// TODO: Consider loading these from a validated env schema (e.g., t3-env)

/** JWT signing secret — must be set via environment variable */
export const JWT_SECRET: string = process.env.JWT_SECRET ?? "";

/** JWT token expiry duration */
export const JWT_EXPIRY = "7d";

/** Refresh token expiry duration */
export const REFRESH_TOKEN_EXPIRY = "30d";

/** Name of the session cookie sent to the browser */
export const SESSION_COOKIE_NAME = "em_session";

/** Name of the refresh token cookie */
export const REFRESH_COOKIE_NAME = "em_refresh";

/** Cookie configuration for session tokens */
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
};

/** Cookie configuration for refresh tokens */
export const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth/refresh",
  maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
};

/** Minimum password length requirement */
export const MIN_PASSWORD_LENGTH = 8;

/** Maximum login attempts before temporary lockout */
export const MAX_LOGIN_ATTEMPTS = 5;

/** Lockout duration in milliseconds (15 minutes) */
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

/** bcrypt salt rounds for password hashing */
export const BCRYPT_SALT_ROUNDS = 12;
