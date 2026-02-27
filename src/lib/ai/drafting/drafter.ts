/**
 * Email Draft Generator
 *
 * Uses an LLM provider and the user's writing profile to generate
 * personalized email draft replies. Supports iterative refinement
 * based on user feedback.
 */

import type { BaseLLMProvider } from "../providers/base";
import type { ProfileData } from "../profile/types";
import type { DraftResult, DraftOptions, DraftFeedback } from "./types";
import {
  DRAFTING_SYSTEM_PROMPT,
  buildDraftingUserPrompt,
} from "./prompts";
import { log } from "@/lib/utils/logger";

/**
 * Generate a draft reply for an email thread.
 */
export async function generateDraft(
  thread: {
    subject: string;
    messages: Array<{
      from: string;
      to: string[];
      body: string;
      sentAt: Date;
    }>;
    userEmail: string;
  },
  profile: ProfileData,
  provider: BaseLLMProvider,
  options?: DraftOptions,
): Promise<DraftResult> {
  log.info("Generating draft reply", {
    userId: profile.userId,
    threadSubject: thread.subject,
    messageCount: thread.messages.length,
  });

  const userPrompt = buildDraftingUserPrompt(thread, profile, options);

  const response = await provider.chat(
    [
      { role: "system", content: DRAFTING_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    { jsonMode: true, temperature: 0.3, maxTokens: 2048 },
  );

  try {
    const parsed = JSON.parse(response.content) as {
      body?: string;
      subject?: string;
      confidence?: number;
      reasoning?: string;
      alternatives?: Array<{ original: string; alternative: string }>;
    };

    const result: DraftResult = {
      body: parsed.body ?? response.content,
      subject: parsed.subject ?? undefined,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.7,
      reasoning: parsed.reasoning ?? "",
      alternatives: parsed.alternatives ?? [],
      tokensUsed: response.usage?.totalTokens ?? 0,
    };

    log.info("Draft generated successfully", {
      userId: profile.userId,
      tokensUsed: result.tokensUsed,
      confidence: result.confidence,
    });

    return result;
  } catch {
    // If JSON parsing fails, treat the whole response as the draft body
    log.warn("Failed to parse draft response as JSON, using raw content");
    return {
      body: response.content,
      confidence: 0.5,
      reasoning: "Response was not structured JSON",
      alternatives: [],
      tokensUsed: response.usage?.totalTokens ?? 0,
    };
  }
}

/**
 * Refine an existing draft based on user feedback.
 */
export async function refineDraft(
  draft: DraftFeedback,
  provider: BaseLLMProvider,
): Promise<DraftResult> {
  log.info("Refining draft", {
    feedbackLength: draft.feedback.length,
    sectionsToChange: draft.sectionsToChange?.length ?? 0,
  });

  const parts: string[] = [
    `Original draft:\n${draft.originalDraft}`,
    `\nUser feedback: ${draft.feedback}`,
  ];

  if (draft.sectionsToChange && draft.sectionsToChange.length > 0) {
    parts.push("\nSpecific sections to change:");
    for (const section of draft.sectionsToChange) {
      parts.push(`- "${section.original}" → ${section.instruction}`);
    }
  }

  parts.push("\nPlease revise the draft according to the feedback while keeping the same writing style.");

  const response = await provider.chat(
    [
      { role: "system", content: DRAFTING_SYSTEM_PROMPT },
      { role: "user", content: parts.join("\n") },
    ],
    { jsonMode: true, temperature: 0.2, maxTokens: 2048 },
  );

  try {
    const parsed = JSON.parse(response.content) as {
      body?: string;
      subject?: string;
      confidence?: number;
      reasoning?: string;
      alternatives?: Array<{ original: string; alternative: string }>;
    };

    return {
      body: parsed.body ?? response.content,
      subject: parsed.subject ?? undefined,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.7,
      reasoning: parsed.reasoning ?? "",
      alternatives: parsed.alternatives ?? [],
      tokensUsed: response.usage?.totalTokens ?? 0,
    };
  } catch {
    return {
      body: response.content,
      confidence: 0.5,
      reasoning: "Response was not structured JSON",
      alternatives: [],
      tokensUsed: response.usage?.totalTokens ?? 0,
    };
  }
}
