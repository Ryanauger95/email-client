/**
 * POST /api/threads/[id]/complete
 * Mark a task-classified thread as completed.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import {
  AuthError,
  NotFoundError,
  formatErrorResponse,
} from "@/lib/utils/errors";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const { id } = await params;

    // Verify thread belongs to user
    const thread = await prisma.emailThread.findFirst({
      where: {
        id,
        account: { userId: session.userId },
      },
      include: { classification: true },
    });

    if (!thread) {
      throw new NotFoundError("Thread", id);
    }

    if (!thread.classification) {
      throw new NotFoundError("Classification for thread", id);
    }

    const classification = await prisma.threadClassification.update({
      where: { threadId: id },
      data: {
        isCompleted: true,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({ classification });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
