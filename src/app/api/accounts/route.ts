/**
 * GET /api/accounts
 *
 * List all connected email accounts for the current user.
 * Returns account metadata without exposing tokens.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const accounts = await prisma.emailAccount.findMany({
      where: { userId: session.userId },
      select: {
        id: true,
        provider: true,
        email: true,
        displayName: true,
        scopes: true,
        isActive: true,
        lastSyncAt: true,
        createdAt: true,
        updatedAt: true,
        // Deliberately omit: accessToken, refreshToken, tokenExpiry, syncCursor
      },
      orderBy: { createdAt: "asc" },
    });

    log.debug("Listed email accounts", {
      userId: session.userId,
      count: accounts.length,
    });

    return NextResponse.json({ accounts });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
