/**
 * Email Sync Job Processor
 *
 * BullMQ worker processor for email sync jobs. Handles syncing
 * a single email account and optionally triggers classification
 * for newly synced messages.
 */

import type { EmailSyncJobPayload, EmailSyncJobResult } from "../types";

// TODO: Import Job type from "bullmq"
// import type { Job } from "bullmq";

/**
 * Process an email sync job.
 *
 * @param job - The BullMQ job containing the sync payload
 * @returns The sync result
 */
export async function processEmailSyncJob(
  job: { data: EmailSyncJobPayload; id?: string },
): Promise<EmailSyncJobResult> {
  // TODO: Import runSync from "../../sync/engine"
  // TODO: Import enqueueClassification from "../queue"
  // TODO: Log the start of the sync with job.id and accountId
  // TODO: Call runSync(job.data.accountId)
  // TODO: Update job progress (job.updateProgress)
  // TODO: If new messages were synced, enqueue classification jobs for new threads
  // TODO: Return the result in EmailSyncJobResult format
  //
  // Implementation outline:
  //   const { accountId, userId } = job.data;
  //   log.info("Processing email sync job", { jobId: job.id, accountId });
  //
  //   const result = await runSync(accountId);
  //
  //   if (result.newMessages > 0) {
  //     // Queue classification for new threads
  //     const newThreadIds = await getNewThreadIds(accountId, result);
  //     for (const threadId of newThreadIds) {
  //       await enqueueClassification({ threadId, userId, accountId });
  //     }
  //   }
  //
  //   return {
  //     accountId,
  //     newMessages: result.newMessages,
  //     updatedMessages: result.updatedMessages,
  //     deletedMessages: result.deletedMessages,
  //     errors: result.errors.length,
  //   };

  void job;
  throw new Error("Not implemented: processEmailSyncJob");
}
