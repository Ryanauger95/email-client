/**
 * POST /api/auth/login
 *
 * Authenticate a user with email and password.
 */

import { NextResponse } from "next/server";

// TODO: Import prisma client, verifyPassword, createSession

export async function POST(request: Request) {
  // TODO: Parse and validate request body (email, password)
  // TODO: Find user by email
  // TODO: Verify password against stored hash
  // TODO: Create a session (set JWT cookie)
  // TODO: Return the user (without password hash)

  void request;
  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
