/**
 * Drafting Prompts
 *
 * System and user prompts for the AI email drafting system.
 * These prompts instruct the LLM to generate personalized
 * email drafts that match the user's writing style.
 */

import type { ProfileData } from "../profile/types";
import type { DraftOptions } from "./types";

/**
 * System prompt that sets up the LLM as an email drafting assistant.
 * Instructs the model to match the user's writing style and tone.
 */
export const DRAFTING_SYSTEM_PROMPT = `You are an expert email drafting assistant. Your job is to write email replies that perfectly match the user's personal writing style and tone.

Guidelines:
- Match the user's formality level, vocabulary, and sentence structure
- Use their typical greeting and sign-off styles
- Mirror their use of bullet points, numbered lists, or paragraph style
- Keep the response appropriate for the context and recipients
- Be concise unless the user prefers detailed responses
- Address all points that need a response from the thread
- If file context is provided, reference relevant information naturally

Respond with a JSON object:
{
  "body": "The draft email text",
  "subject": "Optional modified subject line (null if unchanged)",
  "confidence": 0.0-1.0,
  "reasoning": "Brief explanation of your approach",
  "alternatives": [{ "original": "...", "alternative": "..." }]
}`;

/** Max body length per message to avoid exceeding context window */
const MAX_BODY_LENGTH = 2000;

/** Max number of messages to include from the thread */
const MAX_MESSAGES = 20;

/**
 * Build the user prompt for draft generation, including the thread
 * context, user profile, and any additional options.
 */
export function buildDraftingUserPrompt(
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
  options?: DraftOptions,
): string {
  const parts: string[] = [];

  // Writing style section
  parts.push("## My Writing Style");
  parts.push(`Style summary: ${profile.styleSummary}`);
  parts.push(`Formality: ${profile.tone.formalityScore.toFixed(1)}/1.0`);
  if (profile.tone.toneLabels.length > 0) {
    parts.push(`Tone: ${profile.tone.toneLabels.join(", ")}`);
  }
  if (profile.tone.greetingStyles.length > 0) {
    parts.push(`My typical greetings: ${profile.tone.greetingStyles.join(", ")}`);
  }
  if (profile.tone.signOffStyles.length > 0) {
    parts.push(`My typical sign-offs: ${profile.tone.signOffStyles.join(", ")}`);
  }
  if (profile.patterns.commonPhrases.length > 0) {
    parts.push(`Phrases I commonly use: ${profile.patterns.commonPhrases.slice(0, 8).join(", ")}`);
  }
  parts.push(`I typically write ${profile.patterns.averageEmailLength > 150 ? "longer" : "concise"} emails.`);
  if (profile.patterns.usesBulletPoints) {
    parts.push("I often use bullet points.");
  }

  // Option overrides
  if (options?.tone) {
    parts.push(`\n## Tone Override\nWrite this reply in a ${options.tone} tone.`);
  }
  if (options?.length) {
    const lengthGuide = {
      short: "Keep the reply brief — 1-2 sentences.",
      medium: "Write a moderate-length reply — one paragraph.",
      long: "Write a detailed, thorough reply.",
    };
    parts.push(`\n## Length\n${lengthGuide[options.length]}`);
  }
  if (options?.includeGreeting === false) {
    parts.push("Do NOT include a greeting.");
  }
  if (options?.includeSignOff === false) {
    parts.push("Do NOT include a sign-off.");
  }
  if (options?.keyPoints && options.keyPoints.length > 0) {
    parts.push(`\n## Key Points to Address\n${options.keyPoints.map((p) => `- ${p}`).join("\n")}`);
  }
  if (options?.additionalInstructions) {
    parts.push(`\n## Additional Instructions\n${options.additionalInstructions}`);
  }
  if (options?.fileContext && options.fileContext.length > 0) {
    parts.push("\n## Relevant File Context");
    for (const file of options.fileContext) {
      parts.push(`### ${file.filename}\n${file.snippet}`);
    }
  }

  // Thread context
  parts.push(`\n## Email Thread\nSubject: ${thread.subject}`);
  parts.push(`My email address: ${thread.userEmail}`);

  // Include recent messages (most recent last)
  const messages = thread.messages.slice(-MAX_MESSAGES);
  if (messages.length < thread.messages.length) {
    parts.push(`(Showing ${messages.length} of ${thread.messages.length} messages)`);
  }

  for (const msg of messages) {
    const direction = msg.from === thread.userEmail ? "(me)" : msg.from;
    const date = msg.sentAt.toISOString().split("T")[0];
    let body = msg.body;
    if (body.length > MAX_BODY_LENGTH) {
      body = body.slice(0, MAX_BODY_LENGTH) + "\n[...truncated]";
    }
    parts.push(`\n--- From: ${direction} | To: ${msg.to.join(", ")} | Date: ${date} ---\n${body}`);
  }

  parts.push("\n## Task\nWrite a reply from me to the most recent message in this thread. Match my writing style exactly.");

  return parts.join("\n");
}
