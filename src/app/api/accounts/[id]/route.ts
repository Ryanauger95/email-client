/**
 * GET /api/accounts/[id] - Get detail for a connected email account
 * DELETE /api/accounts/[id] - Disconnect an email account
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import {
  AuthError,
  NotFoundError,
  ForbiddenError,
  formatErrorResponse,
} from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const { id } = await params;

    const account = await prisma.emailAccount.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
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
    });

    if (!account) {
      throw new NotFoundError("EmailAccount", id);
    }

    // Verify the user owns this account
    if (account.userId !== session.userId) {
      throw new ForbiddenError("You do not have access to this account");
    }

    // Strip userId from response (the caller already knows it)
    const { userId: _, ...accountData } = account;

    return NextResponse.json({ account: accountData });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const { id } = await params;

    // Fetch the account to verify ownership before deletion
    const account = await prisma.emailAccount.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        provider: true,
        email: true,
      },
    });

    if (!account) {
      throw new NotFoundError("EmailAccount", id);
    }

    if (account.userId !== session.userId) {
      throw new ForbiddenError("You do not have access to this account");
    }

    // Delete the account record (cascading deletes will handle related data)
    await prisma.emailAccount.delete({
      where: { id },
    });

    log.info("Email account disconnected", {
      userId: session.userId,
      accountId: id,
      provider: account.provider,
      email: account.email,
    });

    return NextResponse.json({
      message: "Account disconnected successfully",
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
