/**
 * Classification Prompts
 *
 * System and user prompts for the AI email classification system.
 * These prompts instruct the LLM to categorize email threads and
 * suggest actions.
 */

import type { ClassificationInput } from "./types";

const MAX_BODY_LENGTH = 2000;
const MAX_MESSAGES = 20;

/**
 * System prompt that sets up the LLM as an email classification assistant.
 * Defines the classification categories, output format, and guidelines.
 */
export const CLASSIFICATION_SYSTEM_PROMPT = `You are an intelligent email classification assistant. Your job is to analyze email threads and classify them into one of three categories:

1. **task** — The user needs to take direct action. They are a primary recipient and the email requires a reply, decision, or completion of some work.

2. **following** — The user is CC'd, mentioned, or should stay informed, but no immediate action is required from them.

3. **summary** — The email is informational only (newsletters, notifications, automated alerts, FYI messages). It can be summarized and archived.

For each classification, you must also:
- Assign a priority level: urgent, high, medium, or low
- Provide a confidence score between 0.0 and 1.0
- Write a brief one-line summary of the thread
- Suggest appropriate actions (reply, delegate, archive, schedule, draft_response, follow_up)
- Extract key topics or entities mentioned
- Estimate time needed to handle (in minutes)

Respond in valid JSON matching this schema:
{
  "category": "task" | "following" | "summary",
  "priority": "urgent" | "high" | "medium" | "low",
  "confidence": number,
  "reasoning": string,
  "summary": string,
  "suggestedActions": [{ "type": string, "description": string, "confidence": number }],
  "topics": string[],
  "estimatedTimeMinutes": number
}`;

/**
 * Build the user prompt containing the thread data to classify.
 */
export function buildClassificationUserPrompt(
  input: ClassificationInput,
): string {
  const messages = input.messages.slice(-MAX_MESSAGES);

  const messagesText = messages
    .map((m, i) => {
      const body =
        m.body.length > MAX_BODY_LENGTH
          ? m.body.slice(0, MAX_BODY_LENGTH) + "\n[...truncated]"
          : m.body;

      return [
        `--- Message ${i + 1} ---`,
        `From: ${m.from}`,
        `To: ${m.to.join(", ")}`,
        m.cc.length > 0 ? `CC: ${m.cc.join(", ")}` : null,
        `Date: ${m.sentAt.toISOString()}`,
        "",
        body,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  return `Classify the following email thread.

My email: ${input.userEmail}
Subject: ${input.subject}
Total messages: ${input.messages.length}${input.messages.length > MAX_MESSAGES ? ` (showing last ${MAX_MESSAGES})` : ""}

${messagesText}`;
}
