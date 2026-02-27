/**
 * Authentication Middleware
 *
 * Provides route protection for API routes and page routes.
 * Uses the session module to verify authentication status.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySession } from "./session";
import { SESSION_COOKIE_NAME } from "./config";

/** Routes that don't require authentication */
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/signup",
  "/features",
  "/pricing",
  "/api/auth/register",
  "/api/auth/login",
];

/** API routes that require authentication */
const PROTECTED_API_PREFIX = "/api/";

/** Auth pages that authenticated users should be redirected away from */
const AUTH_PAGES = ["/login", "/signup"];

/**
 * Next.js middleware function for route protection.
 */
export async function authMiddleware(
  request: NextRequest,
): Promise<NextResponse | undefined> {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (PUBLIC_ROUTES.includes(pathname)) {
    // If user is authenticated and visiting auth pages, redirect to inbox
    if (AUTH_PAGES.includes(pathname)) {
      const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
      if (token) {
        const session = await verifySession(token);
        if (session) {
          return NextResponse.redirect(new URL("/inbox", request.url));
        }
      }
    }
    return NextResponse.next();
  }

  // Check for session token
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    if (pathname.startsWith(PROTECTED_API_PREFIX)) {
      return NextResponse.json(
        { error: { message: "Unauthorized", code: "AUTH_ERROR", statusCode: 401 } },
        { status: 401 },
      );
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Verify the token
  const session = await verifySession(token);
  if (!session) {
    if (pathname.startsWith(PROTECTED_API_PREFIX)) {
      return NextResponse.json(
        { error: { message: "Unauthorized", code: "AUTH_ERROR", statusCode: 401 } },
        { status: 401 },
      );
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Valid session — proceed
  return NextResponse.next();
}

/**
 * Matcher configuration for Next.js middleware.
 */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
