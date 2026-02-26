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

/**
 * Next.js middleware function for route protection.
 *
 * Checks for a valid session cookie on protected routes.
 * Redirects unauthenticated users to the login page for page routes,
 * or returns 401 for API routes.
 */
export async function authMiddleware(request: NextRequest): Promise<NextResponse | undefined> {
  // TODO: Extract the session cookie from the request
  // TODO: Check if the current path is a public route
  // TODO: If not public, verify the session token
  // TODO: If no valid session:
  //   - For API routes: return 401 JSON response
  //   - For page routes: redirect to /login
  // TODO: If valid session, allow the request to proceed
  //
  // Implementation outline:
  //   const { pathname } = request.nextUrl;
  //   if (PUBLIC_ROUTES.includes(pathname)) return;
  //
  //   const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  //   if (!token) {
  //     if (pathname.startsWith(PROTECTED_API_PREFIX)) {
  //       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  //     }
  //     return NextResponse.redirect(new URL("/login", request.url));
  //   }
  //
  //   const session = await verifySession(token);
  //   if (!session) {
  //     if (pathname.startsWith(PROTECTED_API_PREFIX)) {
  //       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  //     }
  //     return NextResponse.redirect(new URL("/login", request.url));
  //   }

  void request;
  void PUBLIC_ROUTES;
  void PROTECTED_API_PREFIX;
  void SESSION_COOKIE_NAME;
  void verifySession;
  return undefined;
}

/**
 * Matcher configuration for Next.js middleware.
 * Excludes static files and public assets from middleware processing.
 */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
