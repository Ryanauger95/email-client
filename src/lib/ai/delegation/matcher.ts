/**
 * Delegation Matcher
 *
 * Uses an LLM to analyze an email thread and suggest the most
 * appropriate direct report to delegate it to, based on expertise,
 * workload, and the nature of the request.
 */

import type { BaseLLMProvider } from "../providers/base";
import type {
  DelegationSuggestion,
  DelegationInput,
} from "./types";
import {
  DELEGATION_SYSTEM_PROMPT,
  buildDelegationUserPrompt,
} from "./prompts";

/**
 * Suggest a delegate for an email thread.
 *
 * @param input - The thread and direct report data
 * @param provider - The LLM provider to use for matching
 * @returns A delegation suggestion with the recommended delegate
 *
 * @example
 * ```ts
 * const provider = await getDefaultProvider(userId);
 * const directReports = await db.directReport.findMany({ where: { managerId: userId } });
 * const suggestion = await suggestDelegate(
 *   { subject, messages, directReports, userTitle },
 *   provider,
 * );
 * if (suggestion.shouldDelegate) {
 *   console.log(`Delegate to: ${suggestion.delegate.name}`);
 * }
 * ```
 */
export async function suggestDelegate(
  input: DelegationInput,
  provider: BaseLLMProvider,
): Promise<DelegationSuggestion> {
  // TODO: Build the user prompt from the input data
  // TODO: Send the prompt to the LLM with JSON mode enabled
  // TODO: Parse the JSON response into a DelegationSuggestion
  // TODO: Validate the delegate IDs match actual direct reports
  // TODO: Handle the case where the LLM says not to delegate
  //
  // Implementation outline:
  //   const userPrompt = buildDelegationUserPrompt(input);
  //   const response = await provider.chat(
  //     [
  //       { role: "system", content: DELEGATION_SYSTEM_PROMPT },
  //       { role: "user", content: userPrompt },
  //     ],
  //     { jsonMode: true, temperature: 0.2 },
  //   );
  //   const suggestion = JSON.parse(response.content) as DelegationSuggestion;
  //   // Validate delegate.id exists in input.directReports
  //   return suggestion;

  void input;
  void provider;
  void DELEGATION_SYSTEM_PROMPT;
  void buildDelegationUserPrompt;
  throw new Error("Not implemented: suggestDelegate");
}
