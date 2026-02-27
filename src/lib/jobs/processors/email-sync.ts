/**
 * Email Sync Job Processor
 *
 * BullMQ worker processor for email sync jobs. Handles syncing
 * a single email account and optionally triggers classification
 * for newly synced messages.
 */

import type { Job } from "bullmq";
import type { EmailSyncJobPayload, EmailSyncJobResult } from "../types";
import { runSync } from "../../sync/engine";
import { log } from "@/lib/utils/logger";
import { prisma } from "@/lib/db";

/**
 * Process an email sync job.
 *
 * @param job - The BullMQ job containing the sync payload
 * @returns The sync result
 */
export async function processEmailSyncJob(
  job: Job<EmailSyncJobPayload>,
): Promise<EmailSyncJobResult> {
  const { accountId, userId } = job.data;

  log.info("Processing email sync job", {
    jobId: job.id,
    accountId,
    userId,
    isInitialSync: job.data.isInitialSync ?? false,
  });

  // Create or update a JobRecord in the database for tracking
  const jobRecord = await prisma.jobRecord.create({
    data: {
      type: "email_sync",
      status: "running",
      referenceId: accountId,
      referenceType: "email_account",
      payload: { accountId, userId, isInitialSync: job.data.isInitialSync },
      startedAt: new Date(),
    },
  });

  try {
    // Update progress
    await job.updateProgress(10);

    // Run the actual sync
    const result = await runSync(accountId);

    await job.updateProgress(100);

    // Build the result
    const jobResult: EmailSyncJobResult = {
      accountId,
      newMessages: result.newMessages,
      updatedMessages: result.updatedMessages,
      deletedMessages: result.deletedMessages,
      errors: result.errors.length,
    };

    // Update job record to completed
    await prisma.jobRecord.update({
      where: { id: jobRecord.id },
      data: {
        status: "completed",
        result: JSON.parse(JSON.stringify(jobResult)),
        progress: 1.0,
        completedAt: new Date(),
      },
    });

    log.info("Email sync job completed", {
      jobId: job.id,
      accountId,
      newMessages: jobResult.newMessages,
      updatedMessages: jobResult.updatedMessages,
      deletedMessages: jobResult.deletedMessages,
      errors: jobResult.errors,
    });

    return jobResult;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    // Update job record to failed
    await prisma.jobRecord.update({
      where: { id: jobRecord.id },
      data: {
        status: "failed",
        error: errorMessage,
        completedAt: new Date(),
      },
    });

    log.error("Email sync job failed", {
      jobId: job.id,
      accountId,
      error: errorMessage,
    });

    throw error;
  }
}
