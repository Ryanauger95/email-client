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

const workers = [syncWorker, classifyWorker, profileWorker, fileIndexWorker];

console.log(`[workers] Starting ${workers.length} workers...`);
console.log(`[workers] - sync-worker (email_sync queue)`);
console.log(`[workers] - classify-worker`);
console.log(`[workers] - profile-worker`);
console.log(`[workers] - file-index-worker`);
console.log(`[workers] All workers started and listening for jobs.`);

/**
 * Graceful shutdown handler.
 * Closes all workers so in-progress jobs can finish before exit.
 */
async function shutdown(signal: string): Promise<void> {
  console.log(`[workers] Received ${signal}. Shutting down gracefully...`);

  // Close all workers - this lets in-flight jobs finish
  const results = await Promise.allSettled(
    workers.map((worker) => worker.close()),
  );

  // Report any workers that failed to close cleanly
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      const workerNames = ["sync-worker", "classify-worker", "profile-worker", "file-index-worker"];
      console.error(
        `[workers] ${workerNames[index]} failed to close:`,
        result.reason?.message ?? result.reason,
      );
    }
  });

  console.log("[workers] All workers closed. Exiting.");
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Handle uncaught errors so the process doesn't silently crash
process.on("uncaughtException", (err) => {
  console.error("[workers] Uncaught exception:", err);
  shutdown("uncaughtException").catch(() => process.exit(1));
});

process.on("unhandledRejection", (reason) => {
  console.error("[workers] Unhandled rejection:", reason);
});
