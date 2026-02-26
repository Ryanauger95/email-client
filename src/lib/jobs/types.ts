/**
 * Job Queue Types
 *
 * Types for the background job processing system powered by BullMQ.
 * Defines job types, payloads, and result shapes for all async tasks.
 */

/** All supported job types in the system */
export enum JobType {
  EMAIL_SYNC = "email_sync",
  CLASSIFY_THREAD = "classify_thread",
  CLASSIFY_BATCH = "classify_batch",
  BUILD_PROFILE = "build_profile",
  UPDATE_PROFILE = "update_profile",
  INDEX_GOOGLE_DRIVE = "index_google_drive",
  INDEX_ONEDRIVE = "index_onedrive",
}

/** Payload for an email sync job */
export interface EmailSyncJobPayload {
  accountId: string;
  userId: string;
  isInitialSync?: boolean;
}

/** Result of an email sync job */
export interface EmailSyncJobResult {
  accountId: string;
  newMessages: number;
  updatedMessages: number;
  deletedMessages: number;
  errors: number;
}

/** Payload for a thread classification job */
export interface ClassifyThreadJobPayload {
  threadId: string;
  userId: string;
  accountId: string;
}

/** Payload for a batch classification job */
export interface ClassifyBatchJobPayload {
  threadIds: string[];
  userId: string;
  accountId: string;
}

/** Result of a classification job */
export interface ClassifyJobResult {
  threadId: string;
  category: string;
  priority: string;
  confidence: number;
}

/** Payload for a profile build job */
export interface BuildProfileJobPayload {
  userId: string;
  /** Maximum number of sent emails to analyze */
  maxEmails?: number;
}

/** Payload for a profile update job */
export interface UpdateProfileJobPayload {
  profileId: string;
  userId: string;
  /** Only analyze emails sent after this date */
  sinceDate: string;
}

/** Result of a profile build/update job */
export interface ProfileJobResult {
  userId: string;
  emailsAnalyzed: number;
  confidence: number;
}

/** Payload for a file indexing job */
export interface FileIndexJobPayload {
  connectionId: string;
  userId: string;
  provider: string;
}

/** Result of a file indexing job */
export interface FileIndexJobResult {
  connectionId: string;
  filesIndexed: number;
  foldersTraversed: number;
  errors: number;
}

/** Union of all job payloads */
export type JobPayload =
  | EmailSyncJobPayload
  | ClassifyThreadJobPayload
  | ClassifyBatchJobPayload
  | BuildProfileJobPayload
  | UpdateProfileJobPayload
  | FileIndexJobPayload;

/** Union of all job results */
export type JobResult =
  | EmailSyncJobResult
  | ClassifyJobResult
  | ProfileJobResult
  | FileIndexJobResult;
