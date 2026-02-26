/**
 * Session Management
 *
 * JWT-based session management with httpOnly cookies. Sessions are
 * stateless tokens containing the user ID and expiry. Refresh tokens
 * allow extending sessions without re-authentication.
 */

import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import {
  JWT_SECRET,
  JWT_EXPIRY,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from "./config";

/** Shape of the decoded JWT payload */
export interface SessionPayload {
  /** The authenticated user's ID */
  userId: string;
  /** The user's email address */
  email: string;
  /** Token issued-at timestamp (seconds since epoch) */
  iat: number;
  /** Token expiry timestamp (seconds since epoch) */
  exp: number;
}

/**
 * Create a new session for the given user and set the session cookie.
 *
 * @param userId - The ID of the user to create a session for
 * @param email - The user's email address to embed in the token
 * @returns The signed JWT token string
 */
export async function createSession(
  userId: string,
  email: string,
): Promise<string> {
  // TODO: Import a JWT library (e.g., jose)
  // TODO: Sign a JWT with the user payload using JWT_SECRET
  // TODO: Set the token as an httpOnly cookie via the cookies() API
  //
  // Implementation outline:
  //   import { SignJWT } from "jose";
  //   const secret = new TextEncoder().encode(JWT_SECRET);
  //   const token = await new SignJWT({ userId, email })
  //     .setProtectedHeader({ alg: "HS256" })
  //     .setIssuedAt()
  //     .setExpirationTime(JWT_EXPIRY)
  //     .sign(secret);
  //   // Set cookie via response headers or cookies() helper
  //   return token;

  void userId;
  void email;
  void JWT_SECRET;
  void JWT_EXPIRY;
  throw new Error("Not implemented: createSession");
}

/**
 * Verify a session token and return its decoded payload.
 *
 * @param token - The JWT token string to verify
 * @returns The decoded session payload, or null if invalid/expired
 */
export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  // TODO: Verify the JWT signature and expiry using jose
  // TODO: Return the decoded payload or null on failure
  //
  // Implementation outline:
  //   import { jwtVerify } from "jose";
  //   try {
  //     const secret = new TextEncoder().encode(JWT_SECRET);
  //     const { payload } = await jwtVerify(token, secret);
  //     return payload as SessionPayload;
  //   } catch {
  //     return null;
  //   }

  void token;
  throw new Error("Not implemented: verifySession");
}

/**
 * Retrieve the current session from request cookies.
 *
 * @param cookies - The cookies accessor (from next/headers)
 * @returns The session payload if a valid session exists, or null
 */
export async function getSession(
  cookies: ReadonlyRequestCookies,
): Promise<SessionPayload | null> {
  // TODO: Read the session cookie by name
  // TODO: If present, verify and decode the token
  // TODO: Return the session payload or null

  void cookies;
  void SESSION_COOKIE_NAME;
  throw new Error("Not implemented: getSession");
}

/**
 * Clear the session by deleting the session cookie.
 *
 * @param cookies - The cookies accessor (from next/headers)
 */
export async function clearSession(
  cookies: ReadonlyRequestCookies,
): Promise<void> {
  // TODO: Delete the session cookie
  // TODO: Also delete the refresh token cookie if present
  //
  // Implementation:
  //   cookies.delete(SESSION_COOKIE_NAME);

  void cookies;
  void SESSION_COOKIE_OPTIONS;
  throw new Error("Not implemented: clearSession");
}
