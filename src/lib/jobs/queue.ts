/**
 * BullMQ Queue Setup
 *
 * Configures and exports the BullMQ queues used for background job
 * processing. All async tasks (email sync, classification, profile
 * building, file indexing) are processed through these queues.
 *
 * Requires a Redis instance — connection details from REDIS_URL env var.
 */

import { Queue } from "bullmq";
import { JobType } from "./types";
import type {
  EmailSyncJobPayload,
  ClassifyThreadJobPayload,
  ClassifyBatchJobPayload,
  BuildProfileJobPayload,
  FileIndexJobPayload,
} from "./types";

/** Parse the Redis connection from environment */
function getRedisConnection(): { host: string; port: number; password?: string } {
  const url = new URL(process.env.REDIS_URL ?? "redis://localhost:6379");
  return {
    host: url.hostname,
    port: parseInt(url.port || "6379"),
    password: url.password || undefined,
  };
}

const connection = getRedisConnection();

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 5000 },
  removeOnComplete: 100,
  removeOnFail: 50,
};

/** Email sync queue */
export const emailSyncQueue = new Queue<EmailSyncJobPayload>(
  JobType.EMAIL_SYNC,
  { connection },
);

/** Classification queue */
export const classifyQueue = new Queue<ClassifyThreadJobPayload | ClassifyBatchJobPayload>(
  JobType.CLASSIFY_THREAD,
  { connection },
);

/** Profile build queue */
export const profileBuildQueue = new Queue<BuildProfileJobPayload>(
  JobType.BUILD_PROFILE,
  { connection },
);

/** File index queue */
export const fileIndexQueue = new Queue<FileIndexJobPayload>(
  JobType.INDEX_GOOGLE_DRIVE,
  { connection },
);

/** Add an email sync job to the queue. */
export async function enqueueEmailSync(
  payload: EmailSyncJobPayload,
): Promise<void> {
  await emailSyncQueue.add(JobType.EMAIL_SYNC, payload, defaultJobOptions);
}

/** Add a classification job to the queue. */
export async function enqueueClassification(
  payload: ClassifyThreadJobPayload,
): Promise<void> {
  await classifyQueue.add(JobType.CLASSIFY_THREAD, payload, defaultJobOptions);
}

/** Add a batch classification job to the queue. */
export async function enqueueBatchClassification(
  payload: ClassifyBatchJobPayload,
): Promise<void> {
  await classifyQueue.add(JobType.CLASSIFY_BATCH, payload, defaultJobOptions);
}

/** Add a profile build job to the queue. */
export async function enqueueProfileBuild(
  payload: BuildProfileJobPayload,
): Promise<void> {
  await profileBuildQueue.add(JobType.BUILD_PROFILE, payload, defaultJobOptions);
}

/** Add a file index job to the queue. */
export async function enqueueFileIndex(
  payload: FileIndexJobPayload,
): Promise<void> {
  await fileIndexQueue.add(
    payload.provider === "onedrive" ? JobType.INDEX_ONEDRIVE : JobType.INDEX_GOOGLE_DRIVE,
    payload,
    defaultJobOptions,
  );
}
