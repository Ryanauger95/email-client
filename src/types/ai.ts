/**
 * AI-related TypeScript types
 *
 * Types for classification, AI profiles, draft generation,
 * and LLM provider configuration.
 */

/**
 * The classification categories the AI assigns to email threads.
 */
export type ClassificationCategory = "task" | "following" | "summary";

/**
 * The result of classifying a single email thread.
 */
export interface ClassificationResult {
  threadId: string;
  category: ClassificationCategory;
  confidence: number;
  reasoning: string;
  suggestedAction: string | null;
  classifiedAt: Date;
}

/**
 * A user's AI profile, built from their email history and writing style.
 */
export interface AiProfile {
  id: string;
  userId: string;
  writingStyle: Record<string, unknown>;
  commonPatterns: string[];
  tonePreferences: string[];
  domainExpertise: string[];
  lastUpdatedAt: Date;
  createdAt: Date;
}

/**
 * A file suggested for attachment based on thread context.
 */
export interface SuggestedFileRef {
  id: string;
  name: string;
  path: string;
  mimeType: string;
  provider: string;
  connectionId: string;
  relevance: number;
  webViewLink: string | null;
}

/**
 * The result of generating or refining a draft reply.
 */
export interface DraftResult {
  body: string;
  subject?: string;
  confidence: number;
  reasoning: string;
  alternatives?: Array<{ original: string; alternative: string }>;
  tokensUsed: number;
  suggestedFiles?: SuggestedFileRef[];
}

/**
 * Options passed when requesting a draft generation.
 */
export interface DraftOptions {
  tone?: string;
  length?: "short" | "medium" | "long";
  keyPoints?: string[];
  includeGreeting?: boolean;
  includeSignOff?: boolean;
  additionalInstructions?: string;
  fileContext?: Array<{ filename: string; snippet: string }>;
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
  temperature?: number;
  maxTokens?: number;
  baseUrl?: string;
}
