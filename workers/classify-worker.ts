/**
 * Classification Worker
 *
 * BullMQ worker that processes AI classification jobs.
 * Classifies email threads into categories (task, following, summary).
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";
import { JobType } from "../src/lib/jobs/types";
import type {
  ClassifyThreadJobPayload,
  ClassifyBatchJobPayload,
} from "../src/lib/jobs/types";
import {
  processClassifyJob,
  processClassifyBatchJob,
} from "../src/lib/jobs/processors/classify";

const connection = new IORedis(
  process.env.REDIS_URL ?? "redis://localhost:6379",
  { maxRetriesPerRequest: null },
);

async function processJob(
  job: Job<ClassifyThreadJobPayload | ClassifyBatchJobPayload>,
): Promise<void> {
  if (job.name === JobType.CLASSIFY_BATCH) {
    await processClassifyBatchJob({
      data: job.data as ClassifyBatchJobPayload,
      id: job.id,
    });
  } else {
    await processClassifyJob({
      data: job.data as ClassifyThreadJobPayload,
      id: job.id,
    });
  }
}

export const classifyWorker = new Worker(
  JobType.CLASSIFY_THREAD,
  processJob,
  {
    connection,
    concurrency: 5,
  },
);

classifyWorker.on("completed", (job) => {
  console.log(`[classify-worker] Job ${job.id} completed`);
});

classifyWorker.on("failed", (job, err) => {
  console.error(`[classify-worker] Job ${job?.id} failed:`, err.message);
});
