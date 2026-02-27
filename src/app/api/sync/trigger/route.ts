/**
 * POST /api/sync/trigger
 *
 * Manually trigger email sync for a connected account.
 * Verifies the authenticated user owns the account, then
 * enqueues a sync job via BullMQ.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { enqueueEmailSync } from "@/lib/jobs/queue";
import { formatErrorResponse, AuthError, NotFoundError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(request: NextRequest) {
  try {
    // Verify session
    const session = await getSession();
    if (!session) {
      throw new AuthError("Authentication required");
    }

    // Parse request body
    const body = await request.json();
    const { accountId } = body;

    if (!accountId || typeof accountId !== "string") {
      return NextResponse.json(
        {
          error: {
            message: "accountId is required and must be a string",
            code: "VALIDATION_ERROR",
            statusCode: 400,
          },
        },
        { status: 400 },
      );
    }

    // Verify user owns the account
    const account = await prisma.emailAccount.findUnique({
      where: { id: accountId },
      select: { id: true, userId: true, isActive: true, provider: true, email: true },
    });

    if (!account) {
      throw new NotFoundError("EmailAccount", accountId);
    }

    if (account.userId !== session.userId) {
      throw new AuthError("You do not own this email account");
    }

    if (!account.isActive) {
      return NextResponse.json(
        {
          error: {
            message: "This email account is not active",
            code: "ACCOUNT_INACTIVE",
            statusCode: 400,
          },
        },
        { status: 400 },
      );
    }

    // Enqueue sync job
    await enqueueEmailSync({
      accountId: account.id,
      userId: session.userId,
    });

    log.info("Manual sync triggered", {
      userId: session.userId,
      accountId: account.id,
      provider: account.provider,
    });

    return NextResponse.json({
      success: true,
      message: `Sync job enqueued for ${account.email} (${account.provider})`,
      accountId: account.id,
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
