/**
 * Profile Build Worker
 *
 * BullMQ worker that processes AI profile building jobs.
 * Analyzes a user's sent emails to build a writing style profile
 * used for generating draft replies that match their voice.
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";

// TODO: Import and use actual profile building logic from src/lib/ai/profile/
// TODO: Import and use the user's configured LLM provider
// TODO: Store/update the AiProfile in the database
// TODO: Add incremental profile updates (not full rebuild every time)

/**
 * Job data for a profile build task.
 */
interface ProfileJobData {
  userId: string;
  accountId: string;
  /** Whether to do a full rebuild or incremental update */
  fullRebuild: boolean;
}

const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

/**
 * Process a single profile build job.
 */
async function processProfileJob(job: Job<ProfileJobData>): Promise<void> {
  const { userId, accountId, fullRebuild } = job.data;

  console.log(
    `[profile-worker] Processing profile job ${job.id} for user ${userId} (full rebuild: ${fullRebuild})`
  );

  // TODO: Implement actual profile building logic
  // 1. Fetch recent sent emails for the user/account from the database
  // 2. Extract writing patterns, tone, common phrases, sign-offs
  // 3. Call the LLM to analyze and summarize the writing style
  // 4. Upsert the AiProfile record in the database
  // 5. Log the profile update for monitoring

  console.log(
    `[profile-worker] Completed profile job ${job.id} for user ${userId}`
  );
}

export const profileWorker = new Worker<ProfileJobData>(
  "profile-build",
  processProfileJob,
  {
    connection,
    concurrency: 2,
    // TODO: Profile builds are expensive; keep concurrency low
  }
);

profileWorker.on("completed", (job) => {
  console.log(`[profile-worker] Job ${job.id} completed successfully`);
});

profileWorker.on("failed", (job, err) => {
  console.error(`[profile-worker] Job ${job?.id} failed:`, err.message);
});
