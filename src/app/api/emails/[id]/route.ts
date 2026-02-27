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
 * GET /api/emails/[id]
 * Get a single email by ID, including attachments.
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

    const email = await prisma.email.findUnique({
      where: { id },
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
        account: {
          select: { userId: true },
        },
      },
    });

    if (!email) {
      throw new NotFoundError("Email", id);
    }

    if (email.account.userId !== session.userId) {
      throw new ForbiddenError("You do not have access to this email");
    }

    const { account: _account, ...emailData } = email;
    return NextResponse.json(emailData);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}

/**
 * PATCH /api/emails/[id]
 * Update email properties (isRead).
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

    const email = await prisma.email.findUnique({
      where: { id },
      include: {
        account: {
          select: { userId: true },
        },
      },
    });

    if (!email) {
      throw new NotFoundError("Email", id);
    }

    if (email.account.userId !== session.userId) {
      throw new ForbiddenError("You do not have access to this email");
    }

    const body = await request.json();

    const updateData: Record<string, boolean> = {};

    if ("isRead" in body) {
      if (typeof body.isRead !== "boolean") {
        throw new ValidationError("isRead must be a boolean");
      }
      updateData.isRead = body.isRead;
    }

    if (Object.keys(updateData).length === 0) {
      throw new ValidationError("At least one field (isRead) must be provided");
    }

    const updated = await prisma.email.update({
      where: { id },
      data: updateData,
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
    });

    return NextResponse.json(updated);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
