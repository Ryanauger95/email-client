/**
 * Profile Build Worker
 *
 * BullMQ worker that processes AI profile building jobs.
 * Analyzes a user's sent emails to build a writing style profile
 * used for generating draft replies that match their voice.
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";
import { JobType } from "../src/lib/jobs/types";
import type {
  BuildProfileJobPayload,
  UpdateProfileJobPayload,
} from "../src/lib/jobs/types";
import {
  processProfileBuildJob,
  processProfileUpdateJob,
} from "../src/lib/jobs/processors/profile-build";

const connection = new IORedis(
  process.env.REDIS_URL ?? "redis://localhost:6379",
  { maxRetriesPerRequest: null },
);

async function processJob(
  job: Job<BuildProfileJobPayload | UpdateProfileJobPayload>,
): Promise<void> {
  if (job.name === JobType.UPDATE_PROFILE) {
    await processProfileUpdateJob({
      data: job.data as UpdateProfileJobPayload,
      id: job.id,
    });
  } else {
    await processProfileBuildJob({
      data: job.data as BuildProfileJobPayload,
      id: job.id,
    });
  }
}

export const profileWorker = new Worker(
  JobType.BUILD_PROFILE,
  processJob,
  {
    connection,
    concurrency: 2,
  },
);

profileWorker.on("completed", (job) => {
  console.log(`[profile-worker] Job ${job.id} completed`);
});

profileWorker.on("failed", (job, err) => {
  console.error(`[profile-worker] Job ${job?.id} failed:`, err.message);
});
