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

const MAX_BODY_LENGTH = 1500;
const MAX_MESSAGES = 10;

/**
 * Build the user prompt for delegation matching.
 */
export function buildDelegationUserPrompt(input: DelegationInput): string {
  const parts: string[] = [];

  parts.push("I need to decide whether to delegate this email and if so, to whom.");
  parts.push(`\nMy role: ${input.userTitle}`);
  parts.push(`\n## Email Thread\nSubject: ${input.subject}`);

  const messages = input.messages.slice(-MAX_MESSAGES);
  if (messages.length < input.messages.length) {
    parts.push(`(Showing ${messages.length} of ${input.messages.length} messages)`);
  }

  for (const msg of messages) {
    const date = msg.sentAt.toISOString().split("T")[0];
    let body = msg.body;
    if (body.length > MAX_BODY_LENGTH) {
      body = body.slice(0, MAX_BODY_LENGTH) + "\n[...truncated]";
    }
    parts.push(`\n--- From: ${msg.from} | Date: ${date} ---\n${body}`);
  }

  parts.push("\n## My Team Members");
  for (const dr of input.directReports) {
    parts.push(`\n### ${dr.name} (ID: ${dr.id})`);
    parts.push(`  Email: ${dr.email}`);
    parts.push(`  Title: ${dr.title}`);
    if (dr.expertise.length > 0) {
      parts.push(`  Expertise: ${dr.expertise.join(", ")}`);
    }
    parts.push(`  Workload: ${Math.round(dr.currentWorkload * 100)}%`);
    if (dr.roleDescription) {
      parts.push(`  Role description: ${dr.roleDescription}`);
    }
  }

  parts.push("\n## Task");
  parts.push("Analyze the email thread above and recommend the best team member to handle it, or indicate if I should handle it myself.");

  return parts.join("\n");
}
