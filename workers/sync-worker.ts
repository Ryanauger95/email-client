/**
 * Email Sync Worker
 *
 * BullMQ worker that processes email synchronization jobs.
 * Pulls new emails from connected providers (Gmail, Outlook)
 * and stores them in the database.
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";

// TODO: Import and use actual sync logic from src/lib/email/
// TODO: Import and use Prisma client for database operations
// TODO: Add retry logic with exponential backoff for provider API failures
// TODO: Emit classification jobs for newly synced threads

/**
 * Job data for an email sync task.
 */
interface SyncJobData {
  accountId: string;
  userId: string;
  /** Whether this is a full initial sync or an incremental sync */
  isInitialSync: boolean;
}

const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

/**
 * Process a single email sync job.
 */
async function processSyncJob(job: Job<SyncJobData>): Promise<void> {
  const { accountId, userId, isInitialSync } = job.data;

  console.log(
    `[sync-worker] Processing sync job ${job.id} for account ${accountId} (initial: ${isInitialSync})`
  );

  // TODO: Implement actual sync logic
  // 1. Fetch the EmailAccount from the database
  // 2. Refresh OAuth tokens if expired
  // 3. Use the appropriate provider client (Gmail/Outlook) to fetch new emails
  // 4. Upsert threads and emails into the database
  // 5. Update the account's syncCursor and lastSyncedAt
  // 6. Enqueue classification jobs for new threads

  console.log(
    `[sync-worker] Completed sync job ${job.id} for account ${accountId}`
  );
}

export const syncWorker = new Worker<SyncJobData>(
  "email-sync",
  processSyncJob,
  {
    connection,
    concurrency: 3,
    // TODO: Configure rate limiting per provider
  }
);

syncWorker.on("completed", (job) => {
  console.log(`[sync-worker] Job ${job.id} completed successfully`);
});

syncWorker.on("failed", (job, err) => {
  console.error(`[sync-worker] Job ${job?.id} failed:`, err.message);
});
