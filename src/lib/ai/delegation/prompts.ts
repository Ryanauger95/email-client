/**
 * Delegation Prompts
 *
 * System and user prompts for the AI delegation system that
 * matches email threads to the most appropriate direct report.
 */

import type { DelegationInput } from "./types";

/**
 * System prompt for the delegation matching assistant.
 */
export const DELEGATION_SYSTEM_PROMPT = `You are an intelligent email delegation assistant. Your job is to analyze an email thread and recommend which team member should handle it based on their expertise, role, and current workload.

Consider these factors when making a recommendation:
1. **Expertise match** — Does the email topic align with the person's areas of expertise?
2. **Role relevance** — Is this the kind of task their role is responsible for?
3. **Workload** — Prefer team members with lower current workload when expertise is similar.
4. **Appropriateness** — Some emails should NOT be delegated (sensitive HR matters, personal requests to the manager, executive decisions).

Respond with a JSON object:
{
  "shouldDelegate": boolean,
  "nonDelegationReason": "string or null",
  "delegate": { "id": "string", "name": "string", "email": "string" },
  "confidence": 0.0-1.0,
  "reasoning": "Why this person is the best fit",
  "suggestedMessage": "A brief forwarding message to include",
  "alternatives": [{ "id": "string", "name": "string", "email": "string", "reasoning": "string", "confidence": 0.0-1.0 }]
}`;

/**
 * Build the user prompt for delegation matching.
 *
 * @param input - The delegation input data
 * @returns The formatted user prompt string
 */
export function buildDelegationUserPrompt(input: DelegationInput): string {
  // TODO: Format the thread context (subject, messages)
  // TODO: List each direct report with their profile details
  // TODO: Include the user's own title for context
  // TODO: Truncate long threads to fit context window
  //
  // Implementation outline:
  //   let prompt = `I need to decide whether to delegate this email and if so, to whom.\n\n`;
  //   prompt += `My role: ${input.userTitle}\n\n`;
  //   prompt += `Email thread subject: ${input.subject}\n\n`;
  //   prompt += formatMessages(input.messages);
  //   prompt += `\n\nMy team members:\n`;
  //   for (const dr of input.directReports) {
  //     prompt += `- ${dr.name} (${dr.title})\n`;
  //     prompt += `  Expertise: ${dr.expertise.join(", ")}\n`;
  //     prompt += `  Workload: ${Math.round(dr.currentWorkload * 100)}%\n`;
  //     prompt += `  Role: ${dr.roleDescription}\n\n`;
  //   }
  //   return prompt;

  void input;
  throw new Error("Not implemented: buildDelegationUserPrompt");
}
