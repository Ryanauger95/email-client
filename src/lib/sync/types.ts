/**
 * Sync Engine Types
 *
 * Types for the synchronization engine that coordinates syncing
 * email accounts and file connections.
 */

import type { EmailProvider } from "../email/common/types";

/** Current status of a sync operation */
export enum SyncStatus {
  IDLE = "idle",
  SYNCING = "syncing",
  COMPLETED = "completed",
  FAILED = "failed",
  SCHEDULED = "scheduled",
}

/** Progress information for an ongoing sync */
export interface SyncProgress {
  accountId: string;
  provider: EmailProvider;
  status: SyncStatus;
  /** Number of messages processed so far */
  messagesProcessed: number;
  /** Total messages to process (if known) */
  totalMessages?: number;
  /** Percentage complete (0-100) */
  percentComplete?: number;
  /** When this sync started */
  startedAt: Date;
  /** When this sync completed (if finished) */
  completedAt?: Date;
  /** Error message if status is FAILED */
  error?: string;
}

/** Configuration for sync scheduling */
export interface SyncConfig {
  /** Default sync interval in milliseconds (e.g., 5 minutes) */
  defaultIntervalMs: number;
  /** Minimum allowed sync interval in milliseconds */
  minIntervalMs: number;
  /** Maximum number of concurrent sync operations */
  maxConcurrency: number;
  /** Maximum number of messages to fetch per sync cycle */
  maxMessagesPerSync: number;
  /** Whether to auto-classify new messages after sync */
  autoClassify: boolean;
}

/** Default sync configuration */
export const DEFAULT_SYNC_CONFIG: SyncConfig = {
  defaultIntervalMs: 5 * 60 * 1000, // 5 minutes
  minIntervalMs: 1 * 60 * 1000, // 1 minute
  maxConcurrency: 3,
  maxMessagesPerSync: 500,
  autoClassify: true,
};
