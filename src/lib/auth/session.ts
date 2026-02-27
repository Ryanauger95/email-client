/**
 * Session Management
 *
 * JWT-based session management with httpOnly cookies. Sessions are
 * stateless tokens containing the user ID and expiry.
 */

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import {
  JWT_SECRET,
  JWT_EXPIRY,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from "./config";

/** Shape of the decoded JWT payload */
export interface SessionPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

function getSecret() {
  return new TextEncoder().encode(JWT_SECRET);
}

/**
 * Create a signed JWT token for the given user.
 */
export async function createSessionToken(
  userId: string,
  email: string,
): Promise<string> {
  const token = await new SignJWT({ userId, email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(getSecret());
  return token;
}

/**
 * Create a session: sign a JWT and set it as an httpOnly cookie.
 * Must be called from a Server Action or Route Handler context.
 */
export async function createSession(
  userId: string,
  email: string,
): Promise<string> {
  const token = await createSessionToken(userId, email);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
  return token;
}

/**
 * Verify a session token and return its decoded payload.
 */
export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Retrieve the current session from request cookies.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

/**
 * Clear the session by deleting the session cookie.
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
