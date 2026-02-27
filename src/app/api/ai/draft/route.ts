/**
 * POST /api/ai/draft
 * Generate an AI draft reply for a thread.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { generateDraft } from "@/lib/ai/drafting/drafter";
import { findRelevantFiles } from "@/lib/ai/drafting/file-context";
import type { ProfileData } from "@/lib/ai/profile/types";
import { AuthError, NotFoundError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const { threadId, tone, length, keyPoints, additionalInstructions, includeGreeting, includeSignOff, fileContext } =
      body as {
        threadId?: string;
        tone?: string;
        length?: "short" | "medium" | "long";
        keyPoints?: string[];
        additionalInstructions?: string;
        includeGreeting?: boolean;
        includeSignOff?: boolean;
        fileContext?: Array<{ filename: string; snippet: string }>;
      };

    if (!threadId) {
      return NextResponse.json(
        { error: { message: "threadId is required", code: "VALIDATION_ERROR", statusCode: 400 } },
        { status: 400 },
      );
    }

    // Fetch thread with emails
    const thread = await prisma.emailThread.findFirst({
      where: { id: threadId, account: { userId: session.userId } },
      include: {
        emails: {
          select: {
            fromEmail: true,
            to: true,
            bodyText: true,
            receivedAt: true,
          },
          orderBy: { receivedAt: "asc" },
        },
        account: {
          select: { email: true },
        },
      },
    });

    if (!thread) throw new NotFoundError("Thread not found");

    // Fetch user's AI profile
    const aiProfile = await prisma.aiProfile.findUnique({
      where: { userId: session.userId },
    });

    // Build ProfileData from DB record (or use defaults)
    const defaultTone: ProfileData["tone"] = {
      formalityScore: 0.5,
      toneLabels: [],
      toneByContext: {
        toSuperiors: "unknown",
        toPeers: "unknown",
        toDirectReports: "unknown",
        toExternal: "unknown",
      },
      greetingStyles: [],
      signOffStyles: [],
    };
    const defaultPatterns: ProfileData["patterns"] = {
      averageSentenceLength: 15,
      averageEmailLength: 100,
      commonPhrases: [],
      vocabularyComplexity: 0.5,
      usesBulletPoints: false,
      usesNumberedLists: false,
      responseTimePatterns: { urgent: 1, normal: 4 },
    };

    const profile: ProfileData = aiProfile
      ? {
          userId: session.userId,
          tone: aiProfile.toneAnalysis
            ? (aiProfile.toneAnalysis as unknown as ProfileData["tone"])
            : defaultTone,
          patterns: aiProfile.writingPatterns
            ? (aiProfile.writingPatterns as unknown as ProfileData["patterns"])
            : defaultPatterns,
          styleSummary:
            (aiProfile.rawAnalysis as Record<string, string>)?.styleSummary ??
            "No style summary available.",
          emailsAnalyzed: aiProfile.emailsAnalyzed,
          lastUpdatedAt: aiProfile.lastAnalyzedAt ?? new Date(),
          confidence:
            (aiProfile.rawAnalysis as Record<string, number>)?.confidence ?? 0.5,
        }
      : {
          userId: session.userId,
          tone: defaultTone,
          patterns: defaultPatterns,
          styleSummary: "No profile built yet. Using neutral style.",
          emailsAnalyzed: 0,
          lastUpdatedAt: new Date(),
          confidence: 0,
        };

    const provider = await getDefaultProvider(session.userId);

    const threadInput = {
      subject: thread.subject ?? "(no subject)",
      messages: thread.emails.map((e: { fromEmail: string; to: string[]; bodyText: string | null; receivedAt: Date }) => ({
        from: e.fromEmail,
        to: e.to,
        body: e.bodyText ?? "",
        sentAt: e.receivedAt,
      })),
      userEmail: thread.account.email,
    };

    // Auto-enrich with file context from user's file manifest
    const suggestedFiles = await findRelevantFiles(session.userId, threadInput);
    const enrichedFileContext = fileContext ?? [];
    if (suggestedFiles.length > 0 && enrichedFileContext.length === 0) {
      // Auto-inject relevant file names as context for the AI
      for (const sf of suggestedFiles) {
        enrichedFileContext.push({
          filename: sf.name,
          snippet: `File: ${sf.name} (${sf.mimeType}) at ${sf.path}`,
        });
      }
    }

    const options = {
      tone,
      length,
      keyPoints,
      additionalInstructions,
      includeGreeting,
      includeSignOff,
      fileContext: enrichedFileContext.length > 0 ? enrichedFileContext : undefined,
    };

    const result = await generateDraft(threadInput, profile, provider, options);

    // Attach suggested files to the result
    if (suggestedFiles.length > 0) {
      result.suggestedFiles = suggestedFiles;
    }

    log.info("Draft API: draft generated", {
      userId: session.userId,
      threadId,
      tokensUsed: result.tokensUsed,
      suggestedFiles: suggestedFiles.length,
    });

    return NextResponse.json(result);
  } catch (error) {
    log.error("Draft API error", {
      error: error instanceof Error ? error.message : String(error),
    });
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
