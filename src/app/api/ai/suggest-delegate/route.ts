/**
 * POST /api/ai/suggest-delegate
 * Get an AI suggestion for who to delegate a thread to.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { suggestDelegate } from "@/lib/ai/delegation/matcher";
import type { DirectReportProfile } from "@/lib/ai/delegation/types";
import { AuthError, NotFoundError, ValidationError, formatErrorResponse } from "@/lib/utils/errors";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const { threadId } = body as { threadId?: string };

    if (!threadId) throw new ValidationError("threadId is required");

    // Fetch the thread with emails
    const thread = await prisma.emailThread.findFirst({
      where: { id: threadId, account: { userId: session.userId } },
      include: {
        emails: {
          select: { fromEmail: true, bodyText: true, receivedAt: true },
          orderBy: { receivedAt: "asc" },
        },
      },
    });
    if (!thread) throw new NotFoundError("Thread not found");

    // Fetch user's active direct reports
    const directReports = await prisma.directReport.findMany({
      where: { userId: session.userId, isActive: true },
    });

    if (directReports.length === 0) {
      return NextResponse.json({
        shouldDelegate: false,
        nonDelegationReason: "No direct reports configured. Add team members in Settings.",
        delegate: { id: "", name: "", email: "" },
        confidence: 0,
        reasoning: "",
        suggestedMessage: "",
        alternatives: [],
      });
    }

    // Count active delegations per report for workload estimation
    const activeDelegationCounts = await prisma.delegation.groupBy({
      by: ["directReportId"],
      where: {
        userId: session.userId,
        status: { in: ["pending", "approved", "sent"] },
      },
      _count: true,
    });
    const workloadMap = new Map(
      activeDelegationCounts.map((d) => [d.directReportId, d._count]),
    );
    const maxCount = Math.max(1, ...activeDelegationCounts.map((d) => d._count));

    const profiles: DirectReportProfile[] = directReports.map((dr) => ({
      id: dr.id,
      name: dr.name,
      email: dr.email,
      title: dr.role ?? "Team Member",
      expertise: dr.skills,
      currentWorkload: (workloadMap.get(dr.id) ?? 0) / maxCount,
      roleDescription: dr.description ?? "",
    }));

    const provider = await getDefaultProvider(session.userId);

    const suggestion = await suggestDelegate(
      {
        subject: thread.subject ?? "(no subject)",
        messages: thread.emails.map((e: { fromEmail: string; bodyText: string | null; receivedAt: Date }) => ({
          from: e.fromEmail,
          body: e.bodyText ?? "",
          sentAt: e.receivedAt,
        })),
        directReports: profiles,
        userTitle: "Manager",
      },
      provider,
    );

    return NextResponse.json(suggestion);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
