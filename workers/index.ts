/**
 * Workers Entry Point
 *
 * Starts all BullMQ background workers and handles graceful shutdown.
 * Run with: `tsx workers/index.ts` or `tsx watch workers/index.ts`
 */

import { syncWorker } from "./sync-worker";
import { classifyWorker } from "./classify-worker";
import { profileWorker } from "./profile-worker";
import { fileIndexWorker } from "./file-index-worker";

// TODO: Add health check endpoint for worker process monitoring
// TODO: Add structured logging (e.g. pino or winston)
// TODO: Add metrics/tracing for job processing latency

const workers = [syncWorker, classifyWorker, profileWorker, fileIndexWorker];

console.log(`[workers] Starting ${workers.length} workers...`);
console.log(`[workers] - sync-worker`);
console.log(`[workers] - classify-worker`);
console.log(`[workers] - profile-worker`);
console.log(`[workers] - file-index-worker`);
console.log(`[workers] All workers started.`);

/**
 * Graceful shutdown handler.
 * Closes all workers so in-progress jobs can finish before exit.
 */
async function shutdown(signal: string): Promise<void> {
  console.log(`[workers] Received ${signal}. Shutting down gracefully...`);

  await Promise.allSettled(workers.map((worker) => worker.close()));

  console.log("[workers] All workers closed. Exiting.");
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
