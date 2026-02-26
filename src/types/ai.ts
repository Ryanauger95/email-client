/**
 * AI-related TypeScript types
 *
 * Types for classification, AI profiles, draft generation,
 * and LLM provider configuration.
 */

// TODO: Refine categories based on user research and iteration

/**
 * The classification categories the AI assigns to email threads.
 */
export type ClassificationCategory =
  | "actionRequired"
  | "followUp"
  | "informational"
  | "delegatable"
  | "spam"
  | "newsletter";

/**
 * The result of classifying a single email thread.
 */
export interface ClassificationResult {
  threadId: string;
  category: ClassificationCategory;
  confidence: number;
  reasoning: string;
  suggestedAction: string | null;
  /** Deadline extracted from the email, if any */
  deadline: Date | null;
  classifiedAt: Date;
}

/**
 * A user's AI profile, built from their email history and writing style.
 */
export interface AiProfile {
  id: string;
  userId: string;
  /** Writing style descriptors learned from sent emails */
  writingStyle: Record<string, unknown>;
  /** Common phrases, sign-offs, and patterns */
  commonPatterns: string[];
  /** Tone preferences (formal, casual, etc.) */
  tonePreferences: string[];
  /** Topics and domains the user frequently engages with */
  domainExpertise: string[];
  lastUpdatedAt: Date;
  createdAt: Date;
}

/**
 * The result of generating or refining a draft reply.
 */
export interface DraftResult {
  threadId: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  /** Confidence that this draft matches the user's style */
  styleConfidence: number;
  /** Suggested refinements or notes from the AI */
  notes: string | null;
}

/**
 * Options passed when requesting a draft generation.
 */
export interface DraftOptions {
  threadId: string;
  /** Additional instructions or context for the AI */
  instructions?: string;
  /** Desired tone override */
  tone?: "formal" | "casual" | "friendly" | "concise";
  /** Maximum length in words (approximate) */
  maxLength?: number;
  /** Whether to include context from linked files */
  includeFileContext?: boolean;
}

/**
 * Supported LLM providers.
 */
export type LLMProvider = "openai" | "anthropic" | "google";

/**
 * Configuration for the user's chosen LLM provider.
 */
export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
  /** Temperature for generation (0-2) */
  temperature?: number;
  /** Maximum tokens for completion */
  maxTokens?: number;
  /** Base URL override for self-hosted or proxy setups */
  baseUrl?: string;
}
