import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import {
  formatErrorResponse,
  AuthError,
  NotFoundError,
  ForbiddenError,
  ValidationError,
} from "@/lib/utils/errors";

/**
 * GET /api/threads/[id]
 * Get a thread with all its emails sorted chronologically.
 * Includes classification data.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      throw new AuthError();
    }

    const { id } = await params;

    const thread = await prisma.emailThread.findUnique({
      where: { id },
      include: {
        classification: {
          select: {
            category: true,
            confidence: true,
            suggestedAction: true,
            isCompleted: true,
          },
        },
        emails: {
          orderBy: { receivedAt: "asc" },
          include: {
            attachments: {
              select: {
                id: true,
                filename: true,
                mimeType: true,
                size: true,
                isInline: true,
              },
            },
          },
        },
        account: {
          select: {
            id: true,
            userId: true,
          },
        },
      },
    });

    if (!thread) {
      throw new NotFoundError("Thread", id);
    }

    if (thread.account.userId !== session.userId) {
      throw new ForbiddenError("You do not have access to this thread");
    }

    // Return thread without the nested account.userId
    const { account: _account, ...threadData } = thread;
    return NextResponse.json({
      ...threadData,
      accountId: thread.accountId,
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}

/**
 * PATCH /api/threads/[id]
 * Update thread properties: isRead, isStarred, isArchived.
 * Accepts a partial body with any combination of those fields.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      throw new AuthError();
    }

    const { id } = await params;

    // Verify ownership
    const thread = await prisma.emailThread.findUnique({
      where: { id },
      include: {
        account: {
          select: { userId: true },
        },
      },
    });

    if (!thread) {
      throw new NotFoundError("Thread", id);
    }

    if (thread.account.userId !== session.userId) {
      throw new ForbiddenError("You do not have access to this thread");
    }

    const body = await request.json();

    // Validate: only allow known fields
    const allowedFields = ["isRead", "isStarred", "isArchived"];
    const updateData: Record<string, boolean> = {};

    for (const field of allowedFields) {
      if (field in body) {
        if (typeof body[field] !== "boolean") {
          throw new ValidationError(`${field} must be a boolean`);
        }
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new ValidationError(
        "At least one field (isRead, isStarred, isArchived) must be provided"
      );
    }

    const updated = await prisma.emailThread.update({
      where: { id },
      data: updateData,
      include: {
        classification: {
          select: {
            category: true,
            confidence: true,
            suggestedAction: true,
          },
        },
      },
    });

    // If marking thread as read, also mark all its emails as read
    if (updateData.isRead === true) {
      await prisma.email.updateMany({
        where: { threadId: id, isRead: false },
        data: { isRead: true },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
