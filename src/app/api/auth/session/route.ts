/**
 * GET /api/auth/session
 *
 * Return the currently authenticated user from the session cookie.
 */

import { NextResponse } from "next/server";

// TODO: Import getSession, prisma client

export async function GET() {
  // TODO: Get the session from the cookie
  // TODO: If no session, return { user: null }
  // TODO: Fetch the user from the database
  // TODO: Return the user

  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
