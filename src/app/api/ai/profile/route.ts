/**
 * GET /api/ai/profile — Get the user's AI profile
 * POST /api/ai/profile — Trigger a profile rebuild
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { enqueueProfileBuild } from "@/lib/jobs/queue";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const profile = await prisma.aiProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!profile) {
      return NextResponse.json({
        profile: null,
        status: "not_started",
      });
    }

    return NextResponse.json({
      profile: {
        id: profile.id,
        status: profile.status,
        toneAnalysis: profile.toneAnalysis,
        writingPatterns: profile.writingPatterns,
        commonPhrases: profile.commonPhrases,
        signatureStyle: profile.signatureStyle,
        emailsAnalyzed: profile.emailsAnalyzed,
        lastAnalyzedAt: profile.lastAnalyzedAt,
        styleSummary:
          (profile.rawAnalysis as Record<string, string>)?.styleSummary ??
          null,
        confidence:
          (profile.rawAnalysis as Record<string, number>)?.confidence ?? null,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      },
      status: profile.status,
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}

export async function POST() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    // Check if user has at least one connected email account
    const accountCount = await prisma.emailAccount.count({
      where: { userId: session.userId, isActive: true },
    });

    if (accountCount === 0) {
      return NextResponse.json(
        {
          error: {
            message:
              "Please connect an email account before building your AI profile",
            code: "NO_ACCOUNTS",
            statusCode: 400,
          },
        },
        { status: 400 },
      );
    }

    // Check if user has LLM configured
    const llmConfig = await prisma.llmConfiguration.findFirst({
      where: { userId: session.userId, isDefault: true, isActive: true },
    });

    if (!llmConfig) {
      return NextResponse.json(
        {
          error: {
            message:
              "Please configure an AI provider in Settings before building your profile",
            code: "NO_LLM_CONFIG",
            statusCode: 400,
          },
        },
        { status: 400 },
      );
    }

    // Enqueue the build job
    await enqueueProfileBuild({ userId: session.userId, maxEmails: 500 });

    // Mark as building
    await prisma.aiProfile.upsert({
      where: { userId: session.userId },
      update: { status: "building" },
      create: { userId: session.userId, status: "building" },
    });

    log.info("Profile rebuild triggered", { userId: session.userId });

    return NextResponse.json({
      message: "Profile build started",
      status: "building",
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
