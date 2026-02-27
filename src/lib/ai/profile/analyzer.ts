/**
 * Email Tone & Pattern Analyzer
 *
 * Uses an LLM to analyze a user's sent emails and extract their
 * writing tone, style patterns, and communication preferences.
 */

import type { BaseLLMProvider } from "../providers/base";
import type { ToneAnalysis, WritingPatterns } from "./types";
import { log } from "@/lib/utils/logger";

const MAX_SAMPLE_EMAILS = 30;
const MAX_BODY_LENGTH = 1500;

const TONE_ANALYSIS_PROMPT = `You are analyzing a person's email writing style. Based on the sample emails below, analyze their tone and communication style.

Respond in valid JSON matching this schema:
{
  "formalityScore": number (0.0 = very casual, 1.0 = very formal),
  "toneLabels": string[] (e.g., ["professional", "warm", "direct"]),
  "toneByContext": {
    "toSuperiors": string (brief description),
    "toPeers": string,
    "toDirectReports": string,
    "toExternal": string
  },
  "greetingStyles": string[] (e.g., ["Hi [Name],", "Hey,", "Hello,"]),
  "signOffStyles": string[] (e.g., ["Best,", "Thanks,", "Cheers,"])
}`;

const PATTERNS_PROMPT = `You are analyzing a person's email writing patterns. Based on the sample emails below, identify their common phrases and vocabulary style.

Respond in valid JSON matching this schema:
{
  "commonPhrases": string[] (5-15 frequently used phrases or expressions),
  "vocabularyComplexity": number (0.0 = simple/plain, 1.0 = complex/sophisticated)
}`;

function truncateBody(body: string): string {
  if (body.length <= MAX_BODY_LENGTH) return body;
  return body.slice(0, MAX_BODY_LENGTH) + "\n[...truncated]";
}

function sampleEmails<T>(emails: T[], count: number): T[] {
  if (emails.length <= count) return emails;
  // Take evenly spaced samples to get a representative set
  const step = emails.length / count;
  return Array.from({ length: count }, (_, i) =>
    emails[Math.floor(i * step)],
  );
}

/**
 * Analyze the tone and style of a user's sent emails.
 */
export async function analyzeEmailTone(
  emails: Array<{ to: string[]; body: string; sentAt: Date }>,
  provider: BaseLLMProvider,
): Promise<ToneAnalysis> {
  const sampled = sampleEmails(emails, MAX_SAMPLE_EMAILS);

  const emailsText = sampled
    .map(
      (e, i) =>
        `--- Email ${i + 1} ---\nTo: ${e.to.join(", ")}\n\n${truncateBody(e.body)}`,
    )
    .join("\n\n");

  const response = await provider.chat(
    [
      { role: "system", content: TONE_ANALYSIS_PROMPT },
      {
        role: "user",
        content: `Analyze the tone of these ${sampled.length} sent emails:\n\n${emailsText}`,
      },
    ],
    { jsonMode: true, temperature: 0.2, maxTokens: 1024 },
  );

  try {
    const raw = JSON.parse(response.content);
    return {
      formalityScore: typeof raw.formalityScore === "number"
        ? Math.max(0, Math.min(1, raw.formalityScore))
        : 0.5,
      toneLabels: Array.isArray(raw.toneLabels) ? raw.toneLabels : [],
      toneByContext: {
        toSuperiors: raw.toneByContext?.toSuperiors ?? "professional",
        toPeers: raw.toneByContext?.toPeers ?? "friendly",
        toDirectReports: raw.toneByContext?.toDirectReports ?? "supportive",
        toExternal: raw.toneByContext?.toExternal ?? "professional",
      },
      greetingStyles: Array.isArray(raw.greetingStyles)
        ? raw.greetingStyles
        : ["Hi,"],
      signOffStyles: Array.isArray(raw.signOffStyles)
        ? raw.signOffStyles
        : ["Best,"],
    };
  } catch (err) {
    log.error("Failed to parse tone analysis", {
      error: err instanceof Error ? err.message : String(err),
    });
    return {
      formalityScore: 0.5,
      toneLabels: ["professional"],
      toneByContext: {
        toSuperiors: "professional",
        toPeers: "friendly",
        toDirectReports: "supportive",
        toExternal: "professional",
      },
      greetingStyles: ["Hi,"],
      signOffStyles: ["Best,"],
    };
  }
}

/**
 * Extract writing patterns from a user's sent emails.
 * Combines local statistical analysis with LLM-powered phrase extraction.
 */
export async function extractWritingPatterns(
  emails: Array<{ body: string; sentAt: Date }>,
  provider: BaseLLMProvider,
): Promise<WritingPatterns> {
  // Local statistical analysis
  const bodies = emails.map((e) => e.body).filter(Boolean);

  let totalSentences = 0;
  let totalWords = 0;
  let bulletPointEmails = 0;
  let numberedListEmails = 0;

  for (const body of bodies) {
    const words = body.split(/\s+/).filter(Boolean);
    totalWords += words.length;
    const sentences = body.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    totalSentences += sentences.length;
    if (/^[\s]*[-•*]\s/m.test(body)) bulletPointEmails++;
    if (/^[\s]*\d+[.)]\s/m.test(body)) numberedListEmails++;
  }

  const avgSentenceLength =
    totalSentences > 0 ? Math.round(totalWords / totalSentences) : 15;
  const avgEmailLength =
    bodies.length > 0 ? Math.round(totalWords / bodies.length) : 100;

  // LLM-powered analysis for common phrases and vocabulary
  const sampled = sampleEmails(bodies, MAX_SAMPLE_EMAILS);
  const emailsText = sampled
    .map((b, i) => `--- Email ${i + 1} ---\n${truncateBody(b)}`)
    .join("\n\n");

  let commonPhrases: string[] = [];
  let vocabularyComplexity = 0.5;

  try {
    const response = await provider.chat(
      [
        { role: "system", content: PATTERNS_PROMPT },
        {
          role: "user",
          content: `Analyze the writing patterns in these ${sampled.length} emails:\n\n${emailsText}`,
        },
      ],
      { jsonMode: true, temperature: 0.2, maxTokens: 512 },
    );

    const raw = JSON.parse(response.content);
    if (Array.isArray(raw.commonPhrases)) commonPhrases = raw.commonPhrases;
    if (typeof raw.vocabularyComplexity === "number") {
      vocabularyComplexity = Math.max(0, Math.min(1, raw.vocabularyComplexity));
    }
  } catch (err) {
    log.warn("LLM pattern extraction failed, using defaults", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return {
    averageSentenceLength: avgSentenceLength,
    averageEmailLength: avgEmailLength,
    commonPhrases,
    vocabularyComplexity,
    usesBulletPoints: bulletPointEmails / Math.max(bodies.length, 1) > 0.15,
    usesNumberedLists: numberedListEmails / Math.max(bodies.length, 1) > 0.1,
    responseTimePatterns: {
      urgent: 1,
      normal: 4,
    },
  };
}
