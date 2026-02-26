/**
 * Email Delegation Types
 *
 * Types for the AI-powered delegation system that suggests which
 * direct report should handle an email thread based on their
 * expertise and workload.
 */

/** Profile of a direct report for delegation matching */
export interface DirectReportProfile {
  /** The direct report's user ID or identifier */
  id: string;
  /** Display name */
  name: string;
  /** Email address */
  email: string;
  /** Job title / role */
  title: string;
  /** Areas of expertise or responsibility */
  expertise: string[];
  /** Current workload indicator (0.0 = free, 1.0 = fully loaded) */
  currentWorkload: number;
  /** Brief description of their role and responsibilities */
  roleDescription: string;
}

/** A suggestion for delegating an email thread */
export interface DelegationSuggestion {
  /** The recommended delegate */
  delegate: {
    id: string;
    name: string;
    email: string;
  };
  /** Confidence in this suggestion (0.0 to 1.0) */
  confidence: number;
  /** Why this person was chosen */
  reasoning: string;
  /** Suggested message to include when forwarding/delegating */
  suggestedMessage: string;
  /** Alternative delegates if the first choice is unavailable */
  alternatives: Array<{
    id: string;
    name: string;
    email: string;
    reasoning: string;
    confidence: number;
  }>;
  /** Whether this seems appropriate to delegate at all */
  shouldDelegate: boolean;
  /** If shouldDelegate is false, why not */
  nonDelegationReason?: string;
}

/** Input for delegation matching */
export interface DelegationInput {
  /** The thread subject */
  subject: string;
  /** The thread messages */
  messages: Array<{
    from: string;
    body: string;
    sentAt: Date;
  }>;
  /** Available direct reports to delegate to */
  directReports: DirectReportProfile[];
  /** The user's own role/title for context */
  userTitle: string;
}
