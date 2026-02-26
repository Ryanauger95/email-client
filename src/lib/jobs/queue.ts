/**
 * BullMQ Queue Setup
 *
 * Configures and exports the BullMQ queues and workers used for
 * background job processing. All async tasks (email sync, classification,
 * profile building, file indexing) are processed through these queues.
 *
 * Requires a Redis instance — connection details from REDIS_URL env var.
 */

import { JobType } from "./types";
import type {
  EmailSyncJobPayload,
  ClassifyThreadJobPayload,
  ClassifyBatchJobPayload,
  BuildProfileJobPayload,
  UpdateProfileJobPayload,
  FileIndexJobPayload,
} from "./types";

// TODO: Import from "bullmq":
//   import { Queue, Worker, QueueScheduler } from "bullmq";

/** Parse the Redis connection from environment */
function getRedisConnection(): { host: string; port: number; password?: string } {
  // TODO: Parse REDIS_URL env var (e.g., "redis://user:pass@host:6379")
  // TODO: Return connection config object for BullMQ
  //
  // Implementation:
  //   const url = new URL(process.env.REDIS_URL ?? "redis://localhost:6379");
  //   return {
  //     host: url.hostname,
  //     port: parseInt(url.port || "6379"),
  //     password: url.password || undefined,
  //   };

  throw new Error("Not implemented: getRedisConnection");
}

/**
 * Email sync queue — handles syncing email accounts with their providers.
 */
// TODO: export const emailSyncQueue = new Queue<EmailSyncJobPayload>(JobType.EMAIL_SYNC, { connection });
export const emailSyncQueue = null as unknown; // Placeholder — replace with BullMQ Queue
void getRedisConnection;

/**
 * Classification queue — handles AI classification of email threads.
 */
// TODO: export const classifyQueue = new Queue<ClassifyThreadJobPayload | ClassifyBatchJobPayload>(JobType.CLASSIFY_THREAD, { connection });
export const classifyQueue = null as unknown; // Placeholder

/**
 * Profile build queue — handles AI analysis of user writing style.
 */
// TODO: export const profileBuildQueue = new Queue<BuildProfileJobPayload | UpdateProfileJobPayload>(JobType.BUILD_PROFILE, { connection });
export const profileBuildQueue = null as unknown; // Placeholder

/**
 * File index queue — handles crawling and indexing file storage providers.
 */
// TODO: export const fileIndexQueue = new Queue<FileIndexJobPayload>(JobType.INDEX_GOOGLE_DRIVE, { connection });
export const fileIndexQueue = null as unknown; // Placeholder

/**
 * Add an email sync job to the queue.
 */
export async function enqueueEmailSync(
  payload: EmailSyncJobPayload,
): Promise<void> {
  // TODO: Add job to emailSyncQueue with appropriate options
  //   await emailSyncQueue.add(JobType.EMAIL_SYNC, payload, {
  //     attempts: 3,
  //     backoff: { type: "exponential", delay: 5000 },
  //     removeOnComplete: 100,
  //     removeOnFail: 50,
  //   });

  void payload;
  throw new Error("Not implemented: enqueueEmailSync");
}

/**
 * Add a classification job to the queue.
 */
export async function enqueueClassification(
  payload: ClassifyThreadJobPayload,
): Promise<void> {
  // TODO: Add job to classifyQueue

  void payload;
  throw new Error("Not implemented: enqueueClassification");
}

/**
 * Add a batch classification job to the queue.
 */
export async function enqueueBatchClassification(
  payload: ClassifyBatchJobPayload,
): Promise<void> {
  // TODO: Add job to classifyQueue

  void payload;
  throw new Error("Not implemented: enqueueBatchClassification");
}

/**
 * Add a profile build job to the queue.
 */
export async function enqueueProfileBuild(
  payload: BuildProfileJobPayload,
): Promise<void> {
  // TODO: Add job to profileBuildQueue

  void payload;
  throw new Error("Not implemented: enqueueProfileBuild");
}

/**
 * Add a file index job to the queue.
 */
export async function enqueueFileIndex(
  payload: FileIndexJobPayload,
): Promise<void> {
  // TODO: Add job to fileIndexQueue

  void payload;
  throw new Error("Not implemented: enqueueFileIndex");
}

// Suppress unused import warnings for types used in TODO comments
void JobType;
