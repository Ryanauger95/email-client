/**
 * File Index Worker
 *
 * BullMQ worker that processes file indexing jobs.
 * Crawls connected file providers (Google Drive, OneDrive),
 * extracts text content, and builds a searchable file manifest
 * for AI context enrichment.
 */

import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";

// TODO: Import and use actual file indexing logic from src/lib/files/
// TODO: Import and use text extraction utilities
// TODO: Store FileManifest records in the database
// TODO: Add incremental indexing (only new/modified files)

/**
 * Job data for a file indexing task.
 */
interface FileIndexJobData {
  connectionId: string;
  userId: string;
  /** Whether to do a full re-index or incremental update */
  fullReindex: boolean;
}

const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

/**
 * Process a single file indexing job.
 */
async function processFileIndexJob(
  job: Job<FileIndexJobData>
): Promise<void> {
  const { connectionId, userId, fullReindex } = job.data;

  console.log(
    `[file-index-worker] Processing file index job ${job.id} for connection ${connectionId} (full: ${fullReindex})`
  );

  // TODO: Implement actual file indexing logic
  // 1. Fetch the FileConnection from the database
  // 2. Refresh OAuth tokens if expired
  // 3. Use the appropriate provider client to list files
  // 4. For each new/modified file:
  //    a. Download or fetch the file content
  //    b. Extract text (PDF parsing, document conversion, etc.)
  //    c. Upsert a FileManifest record with the extracted text
  // 5. Update the connection's lastIndexedAt timestamp

  console.log(
    `[file-index-worker] Completed file index job ${job.id} for connection ${connectionId}`
  );
}

export const fileIndexWorker = new Worker<FileIndexJobData>(
  "file-index",
  processFileIndexJob,
  {
    connection,
    concurrency: 2,
    // TODO: File indexing can be I/O heavy; keep concurrency moderate
  }
);

fileIndexWorker.on("completed", (job) => {
  console.log(`[file-index-worker] Job ${job.id} completed successfully`);
});

fileIndexWorker.on("failed", (job, err) => {
  console.error(`[file-index-worker] Job ${job?.id} failed:`, err.message);
});
