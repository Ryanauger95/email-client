/**
 * Classification Worker
 *
 * BullMQ worker that processes AI classification jobs.
 * Classifies email threads into categories (actionRequired,
 * followUp, informational, delegatable, spam, newsletter).
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";

// TODO: Import and use actual classification logic from src/lib/ai/classification/
// TODO: Import and use the user's configured LLM provider
// TODO: Store classification results in the database
// TODO: Handle classification confidence thresholds

/**
 * Job data for a classification task.
 */
interface ClassifyJobData {
  threadId: string;
  userId: string;
  /** Optional: force reclassification even if already classified */
  force?: boolean;
}

const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

/**
 * Process a single classification job.
 */
async function processClassifyJob(job: Job<ClassifyJobData>): Promise<void> {
  const { threadId, userId, force } = job.data;

  console.log(
    `[classify-worker] Processing classification job ${job.id} for thread ${threadId} (force: ${force ?? false})`
  );

  // TODO: Implement actual classification logic
  // 1. Fetch the thread and its emails from the database
  // 2. Check if already classified (skip unless force=true)
  // 3. Build the prompt with thread context
  // 4. Call the user's configured LLM provider
  // 5. Parse the classification result
  // 6. Store the result in the database
  // 7. If category is "delegatable", optionally enqueue a delegation suggestion job

  console.log(
    `[classify-worker] Completed classification job ${job.id} for thread ${threadId}`
  );
}

export const classifyWorker = new Worker<ClassifyJobData>(
  "email-classify",
  processClassifyJob,
  {
    connection,
    concurrency: 5,
    // TODO: Add rate limiting to stay within LLM API limits
  }
);

classifyWorker.on("completed", (job) => {
  console.log(`[classify-worker] Job ${job.id} completed successfully`);
});

classifyWorker.on("failed", (job, err) => {
  console.error(`[classify-worker] Job ${job?.id} failed:`, err.message);
});
