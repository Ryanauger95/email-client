/**
 * Profile Build Job Processor
 *
 * BullMQ worker processor for user profile building jobs.
 * Analyzes a user's sent emails to create or update their
 * writing style profile.
 */

import type {
  BuildProfileJobPayload,
  UpdateProfileJobPayload,
  ProfileJobResult,
} from "../types";
import { prisma } from "@/lib/db";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { buildUserProfile, updateProfile } from "@/lib/ai/profile/builder";
import type { ProfileData } from "@/lib/ai/profile/types";
import { log } from "@/lib/utils/logger";

/**
 * Process a profile build job (initial build).
 */
export async function processProfileBuildJob(
  job: { data: BuildProfileJobPayload; id?: string },
): Promise<ProfileJobResult> {
  const { userId, maxEmails = 500 } = job.data;
  log.info("Processing profile build job", { jobId: job.id, userId });

  // Mark profile as building
  await prisma.aiProfile.upsert({
    where: { userId },
    update: { status: "building" },
    create: { userId, status: "building" },
  });

  try {
    // Fetch the user's sent emails (outbound = not inbound)
    const sentEmails = await prisma.email.findMany({
      where: {
        account: { userId },
        isInbound: false,
        isDraft: false,
        bodyText: { not: null },
      },
      select: {
        to: true,
        cc: true,
        subject: true,
        bodyText: true,
        receivedAt: true,
      },
      orderBy: { receivedAt: "desc" },
      take: maxEmails,
    });

    const provider = await getDefaultProvider(userId);

    const profile = await buildUserProfile(
      userId,
      sentEmails.map((e) => ({
        to: e.to,
        cc: e.cc,
        subject: e.subject ?? "",
        body: e.bodyText ?? "",
        sentAt: e.receivedAt,
      })),
      provider,
    );

    // Store the profile
    const toneJson = JSON.parse(JSON.stringify(profile.tone));
    const patternsJson = JSON.parse(JSON.stringify(profile.patterns));
    const rawJson = JSON.parse(
      JSON.stringify({
        styleSummary: profile.styleSummary,
        confidence: profile.confidence,
      }),
    );

    await prisma.aiProfile.upsert({
      where: { userId },
      update: {
        toneAnalysis: toneJson,
        writingPatterns: patternsJson,
        commonPhrases: profile.patterns.commonPhrases,
        signatureStyle: profile.tone.signOffStyles[0] ?? null,
        emailsAnalyzed: profile.emailsAnalyzed,
        lastAnalyzedAt: new Date(),
        status: "ready",
        rawAnalysis: rawJson,
      },
      create: {
        userId,
        toneAnalysis: toneJson,
        writingPatterns: patternsJson,
        commonPhrases: profile.patterns.commonPhrases,
        signatureStyle: profile.tone.signOffStyles[0] ?? null,
        emailsAnalyzed: profile.emailsAnalyzed,
        lastAnalyzedAt: new Date(),
        status: "ready",
        rawAnalysis: rawJson,
      },
    });

    log.info("Profile build job complete", {
      jobId: job.id,
      userId,
      emailsAnalyzed: profile.emailsAnalyzed,
    });

    return {
      userId,
      emailsAnalyzed: profile.emailsAnalyzed,
      confidence: profile.confidence,
    };
  } catch (error) {
    // Mark profile as stale on error
    await prisma.aiProfile.upsert({
      where: { userId },
      update: { status: "stale" },
      create: { userId, status: "stale" },
    });
    throw error;
  }
}

/**
 * Process a profile update job (incremental update).
 */
export async function processProfileUpdateJob(
  job: { data: UpdateProfileJobPayload; id?: string },
): Promise<ProfileJobResult> {
  const { userId, sinceDate } = job.data;
  log.info("Processing profile update job", { jobId: job.id, userId });

  // Fetch existing profile
  const existingDbProfile = await prisma.aiProfile.findUnique({
    where: { userId },
  });

  if (!existingDbProfile) {
    // No existing profile — do a full build instead
    return processProfileBuildJob({ data: { userId }, id: job.id });
  }

  // Fetch new sent emails since the given date
  const newEmails = await prisma.email.findMany({
    where: {
      account: { userId },
      isInbound: false,
      isDraft: false,
      bodyText: { not: null },
      receivedAt: { gte: new Date(sinceDate) },
    },
    select: {
      to: true,
      cc: true,
      subject: true,
      bodyText: true,
      receivedAt: true,
    },
    orderBy: { receivedAt: "desc" },
    take: 200,
  });

  if (newEmails.length === 0) {
    return {
      userId,
      emailsAnalyzed: existingDbProfile.emailsAnalyzed,
      confidence:
        (existingDbProfile.rawAnalysis as Record<string, number>)
          ?.confidence ?? 0.5,
    };
  }

  const provider = await getDefaultProvider(userId);

  // Reconstruct the existing ProfileData from DB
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
    commonPhrases: existingDbProfile.commonPhrases,
    vocabularyComplexity: 0.5,
    usesBulletPoints: false,
    usesNumberedLists: false,
    responseTimePatterns: { urgent: 1, normal: 4 },
  };
  const existingProfile: ProfileData = {
    userId,
    tone: existingDbProfile.toneAnalysis
      ? (existingDbProfile.toneAnalysis as unknown as ProfileData["tone"])
      : defaultTone,
    patterns: existingDbProfile.writingPatterns
      ? (existingDbProfile.writingPatterns as unknown as ProfileData["patterns"])
      : defaultPatterns,
    styleSummary:
      (existingDbProfile.rawAnalysis as Record<string, string>)
        ?.styleSummary ?? "",
    emailsAnalyzed: existingDbProfile.emailsAnalyzed,
    lastUpdatedAt: existingDbProfile.lastAnalyzedAt ?? new Date(),
    confidence:
      (existingDbProfile.rawAnalysis as Record<string, number>)
        ?.confidence ?? 0.5,
  };

  const updated = await updateProfile(
    existingProfile,
    newEmails.map((e) => ({
      to: e.to,
      cc: e.cc,
      subject: e.subject ?? "",
      body: e.bodyText ?? "",
      sentAt: e.receivedAt,
    })),
    provider,
  );

  const updatedToneJson = JSON.parse(JSON.stringify(updated.tone));
  const updatedPatternsJson = JSON.parse(JSON.stringify(updated.patterns));

  await prisma.aiProfile.update({
    where: { userId },
    data: {
      toneAnalysis: updatedToneJson,
      writingPatterns: updatedPatternsJson,
      commonPhrases: updated.patterns.commonPhrases,
      signatureStyle: updated.tone.signOffStyles[0] ?? null,
      emailsAnalyzed: updated.emailsAnalyzed,
      lastAnalyzedAt: new Date(),
      status: "ready",
      rawAnalysis: JSON.parse(
        JSON.stringify({
          styleSummary: updated.styleSummary,
          confidence: updated.confidence,
        }),
      ),
    },
  });

  return {
    userId,
    emailsAnalyzed: updated.emailsAnalyzed,
    confidence: updated.confidence,
  };
}
