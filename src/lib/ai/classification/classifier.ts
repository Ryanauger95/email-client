/**
 * Email Thread Classifier
 *
 * Uses an LLM provider to classify email threads into actionable
 * categories. Parses the structured JSON response from the LLM
 * into a typed ClassificationResult.
 */

import type { BaseLLMProvider } from "../providers/base";
import type {
  ClassificationResult,
  ClassificationInput,
  ClassificationCategory,
  PriorityLevel,
  SuggestedAction,
} from "./types";
import {
  CLASSIFICATION_SYSTEM_PROMPT,
  buildClassificationUserPrompt,
} from "./prompts";
import { ProviderError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

const VALID_CATEGORIES: ClassificationCategory[] = [
  "task",
  "following",
  "summary",
];
const VALID_PRIORITIES: PriorityLevel[] = ["urgent", "high", "medium", "low"];

/**
 * Classify an email thread using the given LLM provider.
 */
export async function classifyThread(
  input: ClassificationInput,
  provider: BaseLLMProvider,
): Promise<ClassificationResult> {
  const userPrompt = buildClassificationUserPrompt(input);

  try {
    const response = await provider.chat(
      [
        { role: "system", content: CLASSIFICATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      { jsonMode: true, temperature: 0.1, maxTokens: 1024 },
    );

    const parsed = JSON.parse(response.content);
    const result = validateClassificationResult(parsed);

    log.info("Thread classified", {
      threadId: input.threadId,
      category: result.category,
      confidence: result.confidence,
      model: provider.getModel(),
    });

    return result;
  } catch (error) {
    if (error instanceof ProviderError) throw error;

    log.error("Classification failed, using fallback", {
      threadId: input.threadId,
      error: error instanceof Error ? error.message : String(error),
    });

    // Fallback classification for parse errors
    return {
      category: "summary",
      priority: "low",
      confidence: 0.1,
      reasoning: "Classification failed — defaulted to summary",
      summary: input.subject || "No subject",
      suggestedActions: [
        {
          type: "archive",
          description: "Review manually",
          confidence: 0.1,
        },
      ],
      topics: [],
    };
  }
}

/**
 * Classify multiple threads in batch with concurrency control.
 */
export async function classifyThreadsBatch(
  inputs: ClassificationInput[],
  provider: BaseLLMProvider,
  concurrency: number = 3,
): Promise<ClassificationResult[]> {
  const results: ClassificationResult[] = new Array(inputs.length);
  let cursor = 0;

  async function processNext(): Promise<void> {
    while (cursor < inputs.length) {
      const idx = cursor++;
      results[idx] = await classifyThread(inputs[idx], provider);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, inputs.length) },
    () => processNext(),
  );
  await Promise.all(workers);

  return results;
}

/**
 * Validate and normalize the raw LLM JSON output into a ClassificationResult.
 */
function validateClassificationResult(
  raw: Record<string, unknown>,
): ClassificationResult {
  const category = VALID_CATEGORIES.includes(
    raw.category as ClassificationCategory,
  )
    ? (raw.category as ClassificationCategory)
    : "summary";

  const priority = VALID_PRIORITIES.includes(raw.priority as PriorityLevel)
    ? (raw.priority as PriorityLevel)
    : "medium";

  const confidence = typeof raw.confidence === "number"
    ? Math.max(0, Math.min(1, raw.confidence))
    : 0.5;

  const reasoning = typeof raw.reasoning === "string"
    ? raw.reasoning
    : "No reasoning provided";

  const summary = typeof raw.summary === "string"
    ? raw.summary
    : "No summary available";

  const validActionTypes: SuggestedAction["type"][] = [
    "reply", "delegate", "archive", "schedule", "draft_response", "follow_up",
  ];

  const suggestedActions: SuggestedAction[] = Array.isArray(raw.suggestedActions)
    ? raw.suggestedActions
        .filter(
          (a: Record<string, unknown>) =>
            typeof a.type === "string" &&
            typeof a.description === "string" &&
            validActionTypes.includes(a.type as SuggestedAction["type"]),
        )
        .map((a: Record<string, unknown>) => ({
          type: a.type as SuggestedAction["type"],
          description: a.description as string,
          confidence: typeof a.confidence === "number" ? a.confidence : 0.5,
        }))
    : [];

  const topics = Array.isArray(raw.topics)
    ? raw.topics.filter((t: unknown) => typeof t === "string")
    : [];

  const estimatedTimeMinutes =
    typeof raw.estimatedTimeMinutes === "number"
      ? raw.estimatedTimeMinutes
      : undefined;

  return {
    category,
    priority,
    confidence,
    reasoning,
    summary,
    suggestedActions,
    topics,
    estimatedTimeMinutes,
  };
}
