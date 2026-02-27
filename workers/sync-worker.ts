/**
 * Email Sync Worker
 *
 * BullMQ worker that processes email synchronization jobs.
 * Pulls new emails from connected providers (Gmail, Outlook)
 * and stores them in the database.
 *
 * Run via: `tsx workers/index.ts` (from project root)
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";

// Workers run outside Next.js, so we use relative imports.
// tsx resolves tsconfig paths, but relative paths are more explicit.
import type { EmailSyncJobPayload, EmailSyncJobResult } from "../src/lib/jobs/types";
import { processEmailSyncJob } from "../src/lib/jobs/processors/email-sync";

const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

/**
 * Process a single email sync job by delegating to the processor module.
 */
async function processSyncJob(job: Job<EmailSyncJobPayload>): Promise<EmailSyncJobResult> {
  console.log(
    `[sync-worker] Processing sync job ${job.id} for account ${job.data.accountId}`,
  );

  const result = await processEmailSyncJob(job);

  console.log(
    `[sync-worker] Completed sync job ${job.id} for account ${job.data.accountId}: ` +
    `${result.newMessages} new, ${result.updatedMessages} updated, ${result.deletedMessages} deleted`,
  );

  return result;
}

export const syncWorker = new Worker<EmailSyncJobPayload, EmailSyncJobResult>(
  "email_sync",
  processSyncJob,
  {
    connection,
    concurrency: 3,
    limiter: {
      max: 10,
      duration: 60_000, // Max 10 jobs per minute to avoid API rate limits
    },
  },
);

syncWorker.on("completed", (job, result) => {
  console.log(
    `[sync-worker] Job ${job.id} completed: ${result.newMessages} new messages`,
  );
});

syncWorker.on("failed", (job, err) => {
  console.error(
    `[sync-worker] Job ${job?.id} failed for account ${job?.data?.accountId}:`,
    err.message,
  );
});

syncWorker.on("error", (err) => {
  console.error("[sync-worker] Worker error:", err.message);
});
