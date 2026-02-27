/**
 * GET /api/delegation  — List delegations
 * POST /api/delegation — Create a new delegation
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AuthError, ValidationError, NotFoundError, formatErrorResponse } from "@/lib/utils/errors";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : 50;
    const offset = searchParams.get("offset") ? parseInt(searchParams.get("offset")!, 10) : 0;

    const delegations = await prisma.delegation.findMany({
      where: {
        userId: session.userId,
        ...(status ? { status } : {}),
      },
      include: {
        directReport: {
          select: { id: true, name: true, email: true, role: true },
        },
        thread: {
          select: { id: true, subject: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });

    return NextResponse.json(delegations);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const { threadId, directReportId, draftSubject, draftMessage, aiReasoning, aiConfidence } =
      body as {
        threadId?: string;
        directReportId?: string;
        draftSubject?: string;
        draftMessage?: string;
        aiReasoning?: string;
        aiConfidence?: number;
      };

    if (!threadId) throw new ValidationError("threadId is required");
    if (!directReportId) throw new ValidationError("directReportId is required");

    // Verify the direct report belongs to this user
    const report = await prisma.directReport.findFirst({
      where: { id: directReportId, userId: session.userId },
    });
    if (!report) throw new NotFoundError("Direct report not found");

    // Verify the thread belongs to this user
    const thread = await prisma.emailThread.findFirst({
      where: { id: threadId, account: { userId: session.userId } },
    });
    if (!thread) throw new NotFoundError("Thread not found");

    const delegation = await prisma.delegation.create({
      data: {
        userId: session.userId,
        threadId,
        directReportId,
        draftSubject: draftSubject ?? thread.subject,
        draftMessage: draftMessage ?? null,
        aiReasoning: aiReasoning ?? null,
        aiConfidence: aiConfidence ?? null,
        status: "pending",
      },
      include: {
        directReport: {
          select: { id: true, name: true, email: true, role: true },
        },
        thread: {
          select: { id: true, subject: true },
        },
      },
    });

    return NextResponse.json(delegation, { status: 201 });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
