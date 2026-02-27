/**
 * POST /api/threads/[id]/classify
 * Trigger or re-trigger AI classification for a single thread.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { classifyThread } from "@/lib/ai/classification/classifier";
import type { ClassificationInput } from "@/lib/ai/classification/types";
import {
  AuthError,
  NotFoundError,
  formatErrorResponse,
} from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const { id } = await params;

    // Fetch thread with emails, ensuring it belongs to the user
    const thread = await prisma.emailThread.findFirst({
      where: {
        id,
        account: { userId: session.userId },
      },
      include: {
        emails: {
          orderBy: { receivedAt: "asc" },
          select: {
            from: true,
            to: true,
            cc: true,
            bodyText: true,
            receivedAt: true,
          },
        },
        account: {
          select: { email: true },
        },
      },
    });

    if (!thread) {
      throw new NotFoundError("Thread", id);
    }

    const provider = await getDefaultProvider(session.userId);

    const input: ClassificationInput = {
      threadId: thread.id,
      subject: thread.subject ?? "(no subject)",
      messages: thread.emails.map((e) => ({
        from: e.from,
        to: e.to,
        cc: e.cc,
        body: e.bodyText ?? "",
        sentAt: e.receivedAt,
      })),
      userEmail: thread.account.email,
    };

    const result = await classifyThread(input, provider);

    // Upsert the classification
    const classification = await prisma.threadClassification.upsert({
      where: { threadId: thread.id },
      update: {
        category: result.category,
        confidence: result.confidence,
        reasoning: result.reasoning,
        suggestedAction: result.suggestedActions[0]?.type ?? null,
        modelUsed: provider.getModel(),
        isCompleted: false,
        userOverride: null,
      },
      create: {
        threadId: thread.id,
        category: result.category,
        confidence: result.confidence,
        reasoning: result.reasoning,
        suggestedAction: result.suggestedActions[0]?.type ?? null,
        modelUsed: provider.getModel(),
      },
    });

    log.info("Thread classified via API", {
      threadId: thread.id,
      category: result.category,
    });

    return NextResponse.json({ classification, details: result });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
