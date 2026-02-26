/**
 * Sync Engine
 *
 * Orchestrates the synchronization of email accounts. Determines
 * the provider type, delegates to the appropriate sync module,
 * and handles post-sync tasks like classification.
 */

import type { SyncResult } from "../email/common/types";
import type { SyncProgress } from "./types";

/**
 * Run a sync for a specific email account.
 * Determines the provider and delegates to the appropriate sync function.
 *
 * @param accountId - The email account ID to sync
 * @returns The sync result summary
 *
 * @example
 * ```ts
 * const result = await runSync(accountId);
 * console.log(`Synced ${result.newMessages} new messages`);
 * ```
 */
export async function runSync(accountId: string): Promise<SyncResult> {
  // TODO: Fetch the email account from the database to determine provider
  // TODO: Update sync status to SYNCING
  // TODO: Delegate to syncGmailAccount or syncOutlookAccount based on provider
  // TODO: On success, update sync status to COMPLETED
  // TODO: If autoClassify is enabled, queue classification jobs for new messages
  // TODO: On failure, update sync status to FAILED with error details
  // TODO: Return the normalized SyncResult

  void accountId;
  throw new Error("Not implemented: runSync");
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
  // TODO: Fetch all email accounts for the user from the database
  // TODO: Run syncs concurrently (respecting maxConcurrency from SyncConfig)
  // TODO: Collect and return all results

  void userId;
  throw new Error("Not implemented: runSyncForAllAccounts");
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
  // TODO: Check if there's an active sync for this account
  // TODO: Return the progress information or null

  void accountId;
  throw new Error("Not implemented: getSyncProgress");
}
