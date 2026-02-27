/**
 * Delegation-related TypeScript types
 *
 * Types for direct reports, delegation workflows,
 * suggestions, and approval states.
 */

/**
 * Status of a delegation request.
 */
export type DelegationStatus =
  | "pending"
  | "approved"
  | "sent"
  | "completed"
  | "cancelled";

/**
 * A direct report managed by the current user.
 */
export interface DirectReport {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: string | null;
  department: string | null;
  description: string | null;
  skills: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * A delegation of an email thread to a direct report.
 */
export interface Delegation {
  id: string;
  userId: string;
  threadId: string;
  directReportId: string;
  status: DelegationStatus;
  draftSubject: string | null;
  draftMessage: string | null;
  aiReasoning: string | null;
  aiConfidence: number | null;
  approvedAt: Date | null;
  sentAt: Date | null;
  completedAt: Date | null;
  sentMessageId: string | null;
  createdAt: Date;
  updatedAt: Date;
  directReport?: DirectReport;
  thread?: { id: string; subject: string | null };
}

/**
 * An AI-generated suggestion of whom to delegate a thread to.
 */
export interface DelegationSuggestion {
  delegate: {
    id: string;
    name: string;
    email: string;
  };
  confidence: number;
  reasoning: string;
  suggestedMessage: string;
  shouldDelegate: boolean;
  nonDelegationReason?: string;
  alternatives: Array<{
    id: string;
    name: string;
    email: string;
    reasoning: string;
    confidence: number;
  }>;
}

/**
 * Parameters for creating a new delegation.
 */
export interface CreateDelegationParams {
  threadId: string;
  directReportId: string;
  draftSubject?: string;
  draftMessage?: string;
  aiReasoning?: string;
  aiConfidence?: number;
}
