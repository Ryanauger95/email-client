/**
 * Email Drafting Types
 *
 * Types for the AI-powered email drafting system that generates
 * personalized draft replies matching the user's writing style.
 */

/** Options to customize draft generation */
export interface DraftOptions {
  /** Desired tone override (e.g., "formal", "casual", "friendly") */
  tone?: string;
  /** Desired length: "short" (1-2 sentences), "medium" (paragraph), "long" (detailed) */
  length?: "short" | "medium" | "long";
  /** Specific points to address in the reply */
  keyPoints?: string[];
  /** Whether to include a greeting */
  includeGreeting?: boolean;
  /** Whether to include a sign-off */
  includeSignOff?: boolean;
  /** Additional context or instructions for the draft */
  additionalInstructions?: string;
  /** File context to reference in the draft */
  fileContext?: Array<{
    filename: string;
    snippet: string;
  }>;
}

/** A file suggested for attachment based on thread context */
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

/** The result of generating a draft */
export interface DraftResult {
  /** The generated draft text */
  body: string;
  /** Suggested subject line (for new threads or modified subjects) */
  subject?: string;
  /** Confidence in the draft quality (0.0 to 1.0) */
  confidence: number;
  /** Brief explanation of the approach taken */
  reasoning: string;
  /** Alternative phrasings for key sentences */
  alternatives?: Array<{
    original: string;
    alternative: string;
  }>;
  /** Token usage for this generation */
  tokensUsed: number;
  /** Files suggested for attachment based on thread context */
  suggestedFiles?: SuggestedFileRef[];
}

/** Feedback for refining a draft */
export interface DraftFeedback {
  /** The original draft text */
  originalDraft: string;
  /** Natural language feedback from the user */
  feedback: string;
  /** Specific sections to change (optional) */
  sectionsToChange?: Array<{
    original: string;
    instruction: string;
  }>;
}
