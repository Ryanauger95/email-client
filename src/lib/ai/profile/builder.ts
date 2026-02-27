/**
 * User Profile Builder
 *
 * Orchestrates the profile building process by analyzing a user's
 * sent emails to create a comprehensive writing style profile.
 * Profiles are used to generate personalized email drafts.
 */

import type { BaseLLMProvider } from "../providers/base";
import type { ProfileData } from "./types";
import { analyzeEmailTone, extractWritingPatterns } from "./analyzer";
import { log } from "@/lib/utils/logger";

const STYLE_SUMMARY_PROMPT = `Based on the following tone analysis and writing patterns of a person's email style, write a concise 2-3 sentence summary describing how this person writes emails. This summary will be used as context when generating draft replies in their voice.

Respond with just the summary text, no JSON.`;

/**
 * Calculate confidence based on the number of emails analyzed.
 * More emails = higher confidence, with diminishing returns.
 */
function calculateConfidence(emailCount: number): number {
  if (emailCount === 0) return 0;
  if (emailCount < 10) return 0.3;
  if (emailCount < 50) return 0.5;
  if (emailCount < 100) return 0.7;
  if (emailCount < 500) return 0.85;
  return 0.95;
}

/**
 * Build a complete user profile from their sent emails.
 */
export async function buildUserProfile(
  userId: string,
  emails: Array<{
    to: string[];
    cc: string[];
    subject: string;
    body: string;
    sentAt: Date;
  }>,
  provider: BaseLLMProvider,
): Promise<ProfileData> {
  log.info("Building user profile", {
    userId,
    emailCount: emails.length,
  });

  if (emails.length === 0) {
    return {
      userId,
      tone: {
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
      },
      patterns: {
        averageSentenceLength: 0,
        averageEmailLength: 0,
        commonPhrases: [],
        vocabularyComplexity: 0.5,
        usesBulletPoints: false,
        usesNumberedLists: false,
        responseTimePatterns: { urgent: 1, normal: 4 },
      },
      styleSummary: "Not enough emails to build a profile yet.",
      emailsAnalyzed: 0,
      lastUpdatedAt: new Date(),
      confidence: 0,
    };
  }

  // Run tone analysis and pattern extraction in parallel
  const [tone, patterns] = await Promise.all([
    analyzeEmailTone(
      emails.map((e) => ({ to: e.to, body: e.body, sentAt: e.sentAt })),
      provider,
    ),
    extractWritingPatterns(
      emails.map((e) => ({ body: e.body, sentAt: e.sentAt })),
      provider,
    ),
  ]);

  // Generate a style summary from the combined analysis
  const styleSummary = await generateStyleSummary(tone, patterns, provider);

  const profile: ProfileData = {
    userId,
    tone,
    patterns,
    styleSummary,
    emailsAnalyzed: emails.length,
    lastUpdatedAt: new Date(),
    confidence: calculateConfidence(emails.length),
  };

  log.info("Profile built successfully", {
    userId,
    emailsAnalyzed: emails.length,
    confidence: profile.confidence,
  });

  return profile;
}

/**
 * Generate a natural language style summary from the analysis results.
 */
async function generateStyleSummary(
  tone: ProfileData["tone"],
  patterns: ProfileData["patterns"],
  provider: BaseLLMProvider,
): Promise<string> {
  try {
    const context = [
      `Formality: ${tone.formalityScore.toFixed(1)}/1.0`,
      `Tone: ${tone.toneLabels.join(", ") || "neutral"}`,
      `Greetings: ${tone.greetingStyles.join(", ") || "none detected"}`,
      `Sign-offs: ${tone.signOffStyles.join(", ") || "none detected"}`,
      `Avg sentence length: ${patterns.averageSentenceLength} words`,
      `Avg email length: ${patterns.averageEmailLength} words`,
      `Uses bullet points: ${patterns.usesBulletPoints ? "yes" : "no"}`,
      `Common phrases: ${patterns.commonPhrases.slice(0, 5).join(", ") || "none detected"}`,
      `Vocabulary complexity: ${patterns.vocabularyComplexity.toFixed(1)}/1.0`,
    ].join("\n");

    const response = await provider.chat(
      [
        { role: "system", content: STYLE_SUMMARY_PROMPT },
        { role: "user", content: context },
      ],
      { temperature: 0.3, maxTokens: 256 },
    );

    return response.content.trim();
  } catch (err) {
    log.warn("Failed to generate style summary", {
      error: err instanceof Error ? err.message : String(err),
    });
    return `Writes with a ${tone.formalityScore > 0.6 ? "formal" : "casual"} tone. ${
      tone.toneLabels.length > 0
        ? `Style is ${tone.toneLabels.slice(0, 3).join(", ")}.`
        : ""
    }`;
  }
}

/**
 * Update an existing profile with new emails (incremental).
 */
export async function updateProfile(
  existingProfile: ProfileData,
  newEmails: Array<{
    to: string[];
    cc: string[];
    subject: string;
    body: string;
    sentAt: Date;
  }>,
  provider: BaseLLMProvider,
): Promise<ProfileData> {
  if (newEmails.length === 0) return existingProfile;

  log.info("Updating user profile incrementally", {
    userId: existingProfile.userId,
    newEmailCount: newEmails.length,
  });

  // Build a fresh profile from the new emails
  const newProfile = await buildUserProfile(
    existingProfile.userId,
    newEmails,
    provider,
  );

  // Weighted merge: give more weight to the existing profile
  const totalEmails = existingProfile.emailsAnalyzed + newEmails.length;
  const existingWeight = existingProfile.emailsAnalyzed / totalEmails;
  const newWeight = newEmails.length / totalEmails;

  const mergedFormalityScore =
    existingProfile.tone.formalityScore * existingWeight +
    newProfile.tone.formalityScore * newWeight;

  // Merge common phrases (deduplicate)
  const allPhrases = existingProfile.patterns.commonPhrases.concat(
    newProfile.patterns.commonPhrases,
  );
  const uniquePhrases = Array.from(new Set(allPhrases)).slice(0, 15);

  const mergedGreetings = Array.from(
    new Set(
      existingProfile.tone.greetingStyles.concat(
        newProfile.tone.greetingStyles,
      ),
    ),
  ).slice(0, 5);

  const mergedSignOffs = Array.from(
    new Set(
      existingProfile.tone.signOffStyles.concat(
        newProfile.tone.signOffStyles,
      ),
    ),
  ).slice(0, 5);

  return {
    userId: existingProfile.userId,
    tone: {
      ...newProfile.tone,
      formalityScore: mergedFormalityScore,
      greetingStyles: mergedGreetings,
      signOffStyles: mergedSignOffs,
    },
    patterns: {
      ...newProfile.patterns,
      commonPhrases: uniquePhrases,
    },
    styleSummary: newProfile.styleSummary,
    emailsAnalyzed: totalEmails,
    lastUpdatedAt: new Date(),
    confidence: calculateConfidence(totalEmails),
  };
}
