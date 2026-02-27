/**
 * POST /api/ai/classify
 * Classify a thread or batch of threads using AI.
 * Accepts { threadIds: string[] } in the request body.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { classifyThreadsBatch } from "@/lib/ai/classification/classifier";
import type { ClassificationInput } from "@/lib/ai/classification/types";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";
import { z } from "zod";
import { validate } from "@/lib/utils/validation";

const classifyRequestSchema = z.object({
  threadIds: z.array(z.string()).min(1).max(50),
});

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const body = await request.json();
    const { threadIds } = validate(classifyRequestSchema, body);

    // Fetch threads with emails, ensuring they belong to the user
    const threads = await prisma.emailThread.findMany({
      where: {
        id: { in: threadIds },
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

    if (threads.length === 0) {
      return NextResponse.json({ classifications: [] });
    }

    const provider = await getDefaultProvider(session.userId);

    const inputs: ClassificationInput[] = threads.map((t) => ({
      threadId: t.id,
      subject: t.subject ?? "(no subject)",
      messages: t.emails.map((e) => ({
        from: e.from,
        to: e.to,
        cc: e.cc,
        body: e.bodyText ?? "",
        sentAt: e.receivedAt,
      })),
      userEmail: t.account.email,
    }));

    const results = await classifyThreadsBatch(inputs, provider);

    // Upsert all classifications
    const classifications = await Promise.all(
      results.map((result, i) =>
        prisma.threadClassification.upsert({
          where: { threadId: threads[i].id },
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
            threadId: threads[i].id,
            category: result.category,
            confidence: result.confidence,
            reasoning: result.reasoning,
            suggestedAction: result.suggestedActions[0]?.type ?? null,
            modelUsed: provider.getModel(),
          },
        }),
      ),
    );

    log.info("Batch classification complete", {
      count: classifications.length,
      userId: session.userId,
    });

    return NextResponse.json({
      classifications: classifications.map((c, i) => ({
        ...c,
        details: results[i],
      })),
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
