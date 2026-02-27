/**
 * POST /api/auth/login
 *
 * Authenticate a user with email and password.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { validate, loginSchema } from "@/lib/utils/validation";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = validate(loginSchema, body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        passwordHash: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AuthError("Invalid email or password");
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new AuthError("Invalid email or password");
    }

    await createSession(user.id, user.email);

    log.info("User logged in", { userId: user.id });

    const { passwordHash: _, ...safeUser } = user;
    return NextResponse.json({ user: safeUser });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
