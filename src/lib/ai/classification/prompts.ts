/**
 * Classification Prompts
 *
 * System and user prompts for the AI email classification system.
 * These prompts instruct the LLM to categorize email threads and
 * suggest actions.
 */

import type { ClassificationInput } from "./types";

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
 *
 * @param input - The classification input data
 * @returns The formatted user prompt string
 */
export function buildClassificationUserPrompt(
  input: ClassificationInput,
): string {
  // TODO: Format the thread subject, participants, and messages into a clear prompt
  // TODO: Include the user's email so the LLM can determine if they're in To vs CC
  // TODO: Include timestamps to help determine urgency
  // TODO: Truncate extremely long threads to fit within context window
  //
  // Implementation outline:
  //   const messagesText = input.messages.map((m, i) =>
  //     `--- Message ${i + 1} ---\nFrom: ${m.from}\nTo: ${m.to.join(", ")}\nCC: ${m.cc.join(", ")}\nDate: ${m.sentAt.toISOString()}\n\n${m.body}`
  //   ).join("\n\n");
  //
  //   return `Classify the following email thread.\n\nMy email: ${input.userEmail}\nSubject: ${input.subject}\n\n${messagesText}`;

  void input;
  throw new Error("Not implemented: buildClassificationUserPrompt");
}
