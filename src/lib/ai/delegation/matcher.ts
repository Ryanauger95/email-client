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
import { log } from "@/lib/utils/logger";

/**
 * Suggest a delegate for an email thread.
 */
export async function suggestDelegate(
  input: DelegationInput,
  provider: BaseLLMProvider,
): Promise<DelegationSuggestion> {
  log.info("Suggesting delegate", {
    subject: input.subject,
    directReportCount: input.directReports.length,
  });

  const userPrompt = buildDelegationUserPrompt(input);

  const response = await provider.chat(
    [
      { role: "system", content: DELEGATION_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    { jsonMode: true, temperature: 0.2, maxTokens: 1024 },
  );

  try {
    const parsed = JSON.parse(response.content) as {
      shouldDelegate?: boolean;
      nonDelegationReason?: string;
      delegate?: { id: string; name: string; email: string };
      confidence?: number;
      reasoning?: string;
      suggestedMessage?: string;
      alternatives?: Array<{
        id: string;
        name: string;
        email: string;
        reasoning: string;
        confidence: number;
      }>;
    };

    // Validate delegate ID exists in input
    const validIds = new Set(input.directReports.map((dr) => dr.id));

    if (parsed.shouldDelegate === false) {
      return {
        shouldDelegate: false,
        nonDelegationReason: parsed.nonDelegationReason ?? "AI recommends handling this personally.",
        delegate: { id: "", name: "", email: "" },
        confidence: 0,
        reasoning: parsed.reasoning ?? "",
        suggestedMessage: "",
        alternatives: [],
      };
    }

    // Validate the primary delegate
    const delegate = parsed.delegate;
    if (!delegate || !validIds.has(delegate.id)) {
      // Fallback: pick the first direct report
      const fallback = input.directReports[0];
      log.warn("Delegation: AI returned invalid delegate ID, using fallback", {
        returnedId: delegate?.id,
      });
      return {
        shouldDelegate: true,
        delegate: { id: fallback.id, name: fallback.name, email: fallback.email },
        confidence: 0.3,
        reasoning: parsed.reasoning ?? "Fallback suggestion",
        suggestedMessage: parsed.suggestedMessage ?? "",
        alternatives: [],
      };
    }

    // Filter alternatives to valid IDs
    const alternatives = (parsed.alternatives ?? []).filter((alt) => validIds.has(alt.id));

    return {
      shouldDelegate: true,
      delegate,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.7,
      reasoning: parsed.reasoning ?? "",
      suggestedMessage: parsed.suggestedMessage ?? "",
      alternatives,
    };
  } catch {
    log.error("Failed to parse delegation suggestion JSON");
    // Fallback: suggest the first direct report with low confidence
    const fallback = input.directReports[0];
    return {
      shouldDelegate: true,
      delegate: { id: fallback.id, name: fallback.name, email: fallback.email },
      confidence: 0.2,
      reasoning: "Could not parse AI response, suggesting first available team member.",
      suggestedMessage: "",
      alternatives: [],
    };
  }
}
