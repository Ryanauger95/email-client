/**
 * Delegation-related TypeScript types
 *
 * Types for direct reports, delegation workflows,
 * suggestions, and approval states.
 */

// TODO: Add support for delegation chains (delegating a delegated item)

/**
 * Status of a delegation request.
 */
export type DelegationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "completed"
  | "cancelled";

/**
 * A direct report managed by the current user.
 */
export interface DirectReport {
  id: string;
  managerId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  department: string | null;
  role: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * A delegation of an email thread to a direct report.
 */
export interface Delegation {
  id: string;
  threadId: string;
  delegatorId: string;
  delegateId: string;
  status: DelegationStatus;
  instructions: string | null;
  /** Summary of the thread context provided to the delegate */
  contextSummary: string | null;
  deadline: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * An AI-generated suggestion of whom to delegate a thread to.
 */
export interface DelegationSuggestion {
  threadId: string;
  suggestedDelegateId: string;
  suggestedDelegateName: string;
  confidence: number;
  reasoning: string;
}

/**
 * Parameters for creating a new delegation.
 */
export interface CreateDelegationParams {
  threadId: string;
  delegateId: string;
  instructions?: string;
  deadline?: Date;
}
