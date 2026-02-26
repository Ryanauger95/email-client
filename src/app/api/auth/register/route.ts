/**
 * POST /api/auth/register
 *
 * Create a new user account with email and password.
 */

import { NextResponse } from "next/server";

// TODO: Import prisma client, hashPassword, createSession, validation schema

export async function POST(request: Request) {
  // TODO: Parse and validate request body (email, password, name)
  // TODO: Check if email is already registered
  // TODO: Hash the password
  // TODO: Create the user in the database (with default settings)
  // TODO: Create a session (set JWT cookie)
  // TODO: Return the created user (without password hash)

  void request;
  return NextResponse.json({ error: "Not implemented" }, { status: 501 });
}
