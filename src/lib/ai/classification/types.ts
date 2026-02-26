/**
 * Email Classification Types
 *
 * Types for the AI-powered email classification system that
 * categorizes threads into actionable buckets and suggests
 * appropriate actions.
 */

/**
 * The three primary classification categories:
 * - "task": Requires direct action from the user (reply, complete something)
 * - "following": User is CC'd or should stay informed but no action needed
 * - "summary": FYI/newsletter/notification — can be summarized and archived
 */
export type ClassificationCategory = "task" | "following" | "summary";

/** Priority level for classified threads */
export type PriorityLevel = "urgent" | "high" | "medium" | "low";

/** Suggested action the user can take on a classified thread */
export interface SuggestedAction {
  /** Type of action */
  type:
    | "reply"
    | "delegate"
    | "archive"
    | "schedule"
    | "draft_response"
    | "follow_up";
  /** Human-readable description of the suggested action */
  description: string;
  /** Confidence score (0.0 to 1.0) */
  confidence: number;
  /** Additional metadata for the action (e.g., suggested delegate) */
  metadata?: Record<string, unknown>;
}

/** The result of classifying an email thread */
export interface ClassificationResult {
  /** The assigned category */
  category: ClassificationCategory;
  /** Priority level within the category */
  priority: PriorityLevel;
  /** Confidence score for the classification (0.0 to 1.0) */
  confidence: number;
  /** Brief summary of why this classification was chosen */
  reasoning: string;
  /** One-line summary of the thread */
  summary: string;
  /** Suggested actions the user can take */
  suggestedActions: SuggestedAction[];
  /** Key topics/entities extracted from the thread */
  topics: string[];
  /** Estimated time to handle this thread (in minutes) */
  estimatedTimeMinutes?: number;
}

/** Input data for classification */
export interface ClassificationInput {
  /** The thread ID being classified */
  threadId: string;
  /** Subject of the thread */
  subject: string;
  /** All messages in the thread, ordered chronologically */
  messages: Array<{
    from: string;
    to: string[];
    cc: string[];
    body: string;
    sentAt: Date;
  }>;
  /** The authenticated user's email address (to determine their role) */
  userEmail: string;
}
