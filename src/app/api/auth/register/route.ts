/**
 * POST /api/auth/register
 *
 * Create a new user account with email and password.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { validate, registerSchema } from "@/lib/utils/validation";
import { formatErrorResponse, ValidationError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name } = validate(registerSchema, body);

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      throw new ValidationError("Email already registered", {
        email: ["An account with this email already exists"],
      });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        name,
        settings: {
          create: {
            theme: "dark",
            timezone: "UTC",
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await createSession(user.id, user.email);

    log.info("User registered", { userId: user.id, email: user.email });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
