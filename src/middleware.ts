/**
 * Next.js Middleware Entry Point
 *
 * Delegates to the auth middleware for route protection.
 */

import { authMiddleware } from "@/lib/auth/middleware";

export const middleware = authMiddleware;

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
