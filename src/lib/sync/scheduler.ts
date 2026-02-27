/**
 * Sync Scheduler
 *
 * Manages periodic sync scheduling for email accounts using BullMQ
 * repeatable jobs. Each active email account gets a repeatable job
 * that triggers syncs at a configured interval.
 */

import { DEFAULT_SYNC_CONFIG, type SyncConfig } from "./types";
import { enqueueEmailSync, emailSyncQueue } from "@/lib/jobs/queue";
import { prisma } from "@/lib/db";
import { log } from "@/lib/utils/logger";

/** Map of account IDs to their BullMQ repeatable job keys */
const scheduledSyncs = new Map<string, string>();

/** Whether the scheduler is currently running */
let isRunning = false;

/** The merged config used by the scheduler */
let activeConfig: SyncConfig = DEFAULT_SYNC_CONFIG;

/**
 * Start the sync scheduler.
 * Fetches all active email accounts and schedules periodic sync jobs for each.
 *
 * @param config - Optional sync configuration overrides
 */
export async function startSyncScheduler(
  config?: Partial<SyncConfig>,
): Promise<void> {
  if (isRunning) {
    log.warn("Sync scheduler is already running");
    return;
  }

  // Merge config with defaults
  activeConfig = { ...DEFAULT_SYNC_CONFIG, ...config };

  // Fetch all active email accounts
  const accounts = await prisma.emailAccount.findMany({
    where: { isActive: true },
    select: { id: true, userId: true },
  });

  log.info("Starting sync scheduler", {
    accountCount: accounts.length,
    intervalMs: activeConfig.defaultIntervalMs,
  });

  // Schedule a periodic sync for each account
  for (const account of accounts) {
    await scheduleAccountSync(account.id, activeConfig.defaultIntervalMs, account.userId);
  }

  isRunning = true;
  log.info("Sync scheduler started", {
    scheduledAccounts: scheduledSyncs.size,
  });
}

/**
 * Stop the sync scheduler.
 * Removes all repeatable jobs from the queue.
 */
export async function stopSyncScheduler(): Promise<void> {
  if (!isRunning) {
    return;
  }

  log.info("Stopping sync scheduler", {
    scheduledAccounts: scheduledSyncs.size,
  });

  // Remove all repeatable jobs
  const removePromises: Promise<void>[] = [];
  const accountIds = Array.from(scheduledSyncs.keys());
  for (const accountId of accountIds) {
    removePromises.push(unscheduleAccountSync(accountId));
  }
  await Promise.allSettled(removePromises);

  scheduledSyncs.clear();
  isRunning = false;
  log.info("Sync scheduler stopped");
}

/**
 * Schedule periodic sync for a specific account using BullMQ repeatable jobs.
 *
 * @param accountId - The email account ID to schedule
 * @param intervalMs - The sync interval in milliseconds
 * @param userId - The user ID who owns this account
 */
export async function scheduleAccountSync(
  accountId: string,
  intervalMs: number,
  userId?: string,
): Promise<void> {
  // Validate minimum interval
  const safeInterval = Math.max(intervalMs, activeConfig.minIntervalMs);

  // Remove any existing schedule for this account
  if (scheduledSyncs.has(accountId)) {
    await unscheduleAccountSync(accountId);
  }

  // Resolve userId if not provided
  let resolvedUserId = userId;
  if (!resolvedUserId) {
    const account = await prisma.emailAccount.findUnique({
      where: { id: accountId },
      select: { userId: true },
    });
    resolvedUserId = account?.userId ?? "";
  }

  // Add a repeatable job to the BullMQ queue
  const jobName = `sync-${accountId}`;
  const job = await emailSyncQueue.add(
    jobName,
    {
      accountId,
      userId: resolvedUserId,
    },
    {
      repeat: {
        every: safeInterval,
      },
      jobId: `repeat-sync-${accountId}`,
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: 50,
      removeOnFail: 20,
    },
  );

  // Store the job key for later removal
  scheduledSyncs.set(accountId, job.repeatJobKey ?? jobName);

  log.info("Scheduled account sync", {
    accountId,
    intervalMs: safeInterval,
  });
}

/**
 * Remove a scheduled sync for an account.
 *
 * @param accountId - The email account ID to unschedule
 */
export async function unscheduleAccountSync(accountId: string): Promise<void> {
  const jobKey = scheduledSyncs.get(accountId);

  if (jobKey) {
    try {
      // Remove the repeatable job from BullMQ
      await emailSyncQueue.removeRepeatableByKey(jobKey);
    } catch (error) {
      // It's possible the job was already removed, log but don't fail
      log.warn("Failed to remove repeatable job (may not exist)", {
        accountId,
        jobKey,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    scheduledSyncs.delete(accountId);
    log.info("Unscheduled account sync", { accountId });
  }
}

/**
 * Check if the scheduler is currently running.
 */
export function isSchedulerRunning(): boolean {
  return isRunning;
}

/**
 * Get the number of currently scheduled accounts.
 */
export function getScheduledAccountCount(): number {
  return scheduledSyncs.size;
}
