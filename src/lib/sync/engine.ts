/**
 * Sync Engine
 *
 * Orchestrates the synchronization of email accounts. Determines
 * the provider type, delegates to the appropriate sync module,
 * and handles post-sync tasks like classification.
 */

import type { SyncResult } from "../email/common/types";
import { EmailProvider } from "../email/common/types";
import type { SyncProgress } from "./types";
import { SyncStatus, DEFAULT_SYNC_CONFIG } from "./types";
import { syncGmailAccount } from "../email/gmail/sync";
import { syncOutlookAccount } from "../email/outlook/sync";
import { prisma } from "@/lib/db";
import { enqueueBatchClassification } from "@/lib/jobs/queue";
import { log } from "@/lib/utils/logger";
import { NotFoundError, ProviderError } from "@/lib/utils/errors";

/** In-memory map of active sync progress for status queries */
const activeSyncs = new Map<string, SyncProgress>();

/**
 * Run a sync for a specific email account.
 * Determines the provider and delegates to the appropriate sync function.
 *
 * @param accountId - The email account ID to sync
 * @returns The sync result summary
 */
export async function runSync(accountId: string): Promise<SyncResult> {
  // Fetch the email account from the database to determine provider
  const account = await prisma.emailAccount.findUnique({
    where: { id: accountId },
    select: { id: true, userId: true, provider: true, isActive: true },
  });

  if (!account) {
    throw new NotFoundError("EmailAccount", accountId);
  }

  if (!account.isActive) {
    throw new ProviderError(
      account.provider,
      `Account ${accountId} is inactive`,
    );
  }

  const provider = account.provider as EmailProvider;

  // Update sync status to SYNCING
  const progress: SyncProgress = {
    accountId,
    provider,
    status: SyncStatus.SYNCING,
    messagesProcessed: 0,
    startedAt: new Date(),
  };
  activeSyncs.set(accountId, progress);

  try {
    let result: SyncResult;

    switch (provider) {
      case EmailProvider.GMAIL: {
        const gmailResult = await syncGmailAccount(accountId);
        result = {
          accountId,
          provider: EmailProvider.GMAIL,
          newMessages: gmailResult.newMessages,
          updatedMessages: gmailResult.updatedMessages,
          deletedMessages: gmailResult.deletedMessages,
          errors: gmailResult.errors,
          syncedAt: new Date(),
        };
        break;
      }

      case EmailProvider.OUTLOOK: {
        const outlookResult = await syncOutlookAccount(accountId);
        result = {
          accountId,
          provider: EmailProvider.OUTLOOK,
          newMessages: outlookResult.newMessages,
          updatedMessages: outlookResult.updatedMessages,
          deletedMessages: outlookResult.deletedMessages,
          errors: outlookResult.errors,
          syncedAt: new Date(),
        };
        break;
      }

      default:
        throw new ProviderError(
          String(provider),
          `Unsupported email provider: ${provider}`,
        );
    }

    // Update sync status to COMPLETED
    activeSyncs.set(accountId, {
      ...progress,
      status: SyncStatus.COMPLETED,
      messagesProcessed: result.newMessages + result.updatedMessages,
      completedAt: new Date(),
    });

    // If autoClassify is enabled, queue classification for new threads
    if (DEFAULT_SYNC_CONFIG.autoClassify && result.newMessages > 0) {
      try {
        // Find threads that received new messages during this sync
        const recentThreads = await prisma.emailThread.findMany({
          where: {
            accountId,
            lastMessageAt: {
              gte: new Date(Date.now() - 60 * 1000), // Threads updated in last minute
            },
            classification: null, // Only unclassified threads
          },
          select: { id: true },
          take: 100, // Limit batch size
        });

        if (recentThreads.length > 0) {
          const threadIds = recentThreads.map((t) => t.id);
          await enqueueBatchClassification({
            threadIds,
            userId: account.userId,
            accountId,
          });
          log.info("Enqueued batch classification for new threads", {
            accountId,
            threadCount: threadIds.length,
          });
        }
      } catch (classifyError) {
        // Don't fail the sync if classification enqueue fails
        log.error("Failed to enqueue classification after sync", {
          accountId,
          error: classifyError instanceof Error ? classifyError.message : String(classifyError),
        });
      }
    }

    return result;
  } catch (error) {
    // Update sync status to FAILED
    activeSyncs.set(accountId, {
      ...progress,
      status: SyncStatus.FAILED,
      error: error instanceof Error ? error.message : String(error),
      completedAt: new Date(),
    });

    log.error("Sync failed", {
      accountId,
      provider,
      error: error instanceof Error ? error.message : String(error),
    });

    throw error;
  }
}

/**
 * Run sync for all email accounts belonging to a user.
 *
 * @param userId - The user's ID
 * @returns Array of sync results, one per account
 */
export async function runSyncForAllAccounts(
  userId: string,
): Promise<SyncResult[]> {
  // Fetch all active email accounts for the user
  const accounts = await prisma.emailAccount.findMany({
    where: { userId, isActive: true },
    select: { id: true },
  });

  if (accounts.length === 0) {
    log.info("No active accounts to sync", { userId });
    return [];
  }

  // Run syncs with controlled concurrency
  const maxConcurrency = DEFAULT_SYNC_CONFIG.maxConcurrency;
  const results: SyncResult[] = [];

  // Process in batches to respect maxConcurrency
  for (let i = 0; i < accounts.length; i += maxConcurrency) {
    const batch = accounts.slice(i, i + maxConcurrency);
    const batchResults = await Promise.allSettled(
      batch.map((account) => runSync(account.id)),
    );

    for (const result of batchResults) {
      if (result.status === "fulfilled") {
        results.push(result.value);
      } else {
        log.error("Account sync failed in batch", {
          userId,
          error: result.reason?.message ?? "Unknown error",
        });
      }
    }
  }

  return results;
}

/**
 * Get the current sync progress for an account.
 *
 * @param accountId - The email account ID
 * @returns The current sync progress, or null if no sync is active
 */
export async function getSyncProgress(
  accountId: string,
): Promise<SyncProgress | null> {
  return activeSyncs.get(accountId) ?? null;
}
