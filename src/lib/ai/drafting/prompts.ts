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

/**
 * Build the user prompt for draft generation, including the thread
 * context, user profile, and any additional options.
 *
 * @param thread - The thread to reply to
 * @param profile - The user's writing style profile
 * @param options - Optional customization parameters
 * @returns The formatted user prompt string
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
  // TODO: Format the thread messages into a readable conversation
  // TODO: Include the user's profile summary and style characteristics
  // TODO: Include any option overrides (tone, length, key points)
  // TODO: Include file context snippets if provided
  // TODO: Truncate long threads to fit context window
  //
  // Implementation outline:
  //   let prompt = `Write a reply to this email thread.\n\n`;
  //   prompt += `My writing style: ${profile.styleSummary}\n`;
  //   prompt += `Formality: ${profile.tone.formalityScore}/1.0\n`;
  //   prompt += `Common greetings: ${profile.tone.greetingStyles.join(", ")}\n`;
  //   prompt += `Common sign-offs: ${profile.tone.signOffStyles.join(", ")}\n\n`;
  //   prompt += `Thread subject: ${thread.subject}\n\n`;
  //   prompt += formatMessages(thread.messages);
  //   if (options?.keyPoints) prompt += `\nKey points to address: ${options.keyPoints.join(", ")}`;
  //   if (options?.fileContext) prompt += `\nRelevant files:\n${formatFileContext(options.fileContext)}`;
  //   return prompt;

  void thread;
  void profile;
  void options;
  throw new Error("Not implemented: buildDraftingUserPrompt");
}
