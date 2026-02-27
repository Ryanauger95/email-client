/**
 * Outlook Sync Engine
 *
 * Handles initial and incremental synchronization of Outlook messages
 * into the local database. Uses Microsoft Graph delta queries for
 * efficient incremental syncs after the first full sync.
 */

import { OutlookClient } from "./client";
import type { OutlookMessage } from "./types";
import { normalizeOutlookMessage, formatEmailAddress } from "../common/normalize";
import { prisma } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/encryption";
import { log } from "@/lib/utils/logger";
import { NotFoundError, ProviderError } from "@/lib/utils/errors";
import { DEFAULT_SYNC_CONFIG } from "@/lib/sync/types";

/** Result of a sync operation */
export interface OutlookSyncResult {
  accountId: string;
  newMessages: number;
  updatedMessages: number;
  deletedMessages: number;
  newDeltaLink: string;
  errors: Array<{ messageId: string; error: string }>;
}

/**
 * Sync an Outlook account -- chooses initial or incremental based on
 * whether a syncCursor (deltaLink) exists for the account.
 *
 * @param accountId - The email account ID to sync
 * @returns The sync result summary
 */
export async function syncOutlookAccount(
  accountId: string,
): Promise<OutlookSyncResult> {
  // Fetch the email account record
  const account = await prisma.emailAccount.findUnique({
    where: { id: accountId },
  });

  if (!account) {
    throw new NotFoundError("EmailAccount", accountId);
  }

  if (account.provider !== "outlook") {
    throw new ProviderError("Outlook", `Account ${accountId} is not an Outlook account`);
  }

  // Decrypt tokens
  const accessToken = decrypt(account.accessToken);
  const refreshToken = account.refreshToken ? decrypt(account.refreshToken) : undefined;

  // Create client
  const client = new OutlookClient(accessToken, refreshToken);

  let result: OutlookSyncResult;

  if (!account.syncCursor) {
    // Initial sync
    log.info("Starting initial Outlook sync", { accountId });
    result = await performInitialSync(accountId, client);
  } else {
    // Incremental sync
    log.info("Starting incremental Outlook sync", { accountId });
    try {
      result = await performIncrementalSync(accountId, client, account.syncCursor);
    } catch (error) {
      // If the delta link is expired, fall back to initial sync
      const errorMsg = error instanceof Error ? error.message : String(error);
      if (errorMsg.includes("410") || errorMsg.includes("resyncRequired") || errorMsg.includes("syncStateNotFound")) {
        log.warn("Delta link expired, falling back to initial sync", {
          accountId,
          error: errorMsg,
        });
        result = await performInitialSync(accountId, client);
      } else {
        throw error;
      }
    }
  }

  // If the client refreshed the token, persist the new encrypted tokens
  const currentAccessToken = client.getAccessToken();
  if (currentAccessToken !== accessToken) {
    const updateData: Record<string, string> = {
      accessToken: encrypt(currentAccessToken),
    };
    const currentRefreshToken = client.getRefreshToken();
    if (currentRefreshToken && currentRefreshToken !== refreshToken) {
      updateData.refreshToken = encrypt(currentRefreshToken);
    }
    await prisma.emailAccount.update({
      where: { id: accountId },
      data: updateData,
    });
  }

  // Update syncCursor and lastSyncAt
  await prisma.emailAccount.update({
    where: { id: accountId },
    data: {
      syncCursor: result.newDeltaLink,
      lastSyncAt: new Date(),
    },
  });

  log.info("Outlook sync completed", {
    accountId,
    newMessages: result.newMessages,
    updatedMessages: result.updatedMessages,
    deletedMessages: result.deletedMessages,
    errors: result.errors.length,
  });

  return result;
}

/**
 * Perform an initial full sync of the Outlook account.
 * Uses the delta query endpoint to get all messages and obtain a deltaLink
 * for future incremental syncs.
 */
async function performInitialSync(
  accountId: string,
  client: OutlookClient,
): Promise<OutlookSyncResult> {
  const maxMessages = DEFAULT_SYNC_CONFIG.maxMessagesPerSync;
  const errors: Array<{ messageId: string; error: string }> = [];
  let newMessages = 0;
  let deltaLink = "";

  // Start a delta query from the inbox
  let response = await client.startDeltaQuery();
  let totalFetched = 0;

  while (true) {
    // Process each message in this page
    for (const message of response.value) {
      if (totalFetched >= maxMessages) break;

      try {
        await upsertOutlookMessage(accountId, message);
        newMessages++;
        totalFetched++;
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        errors.push({ messageId: message.id, error: errMsg });
        log.error("Failed to upsert Outlook message", {
          accountId,
          messageId: message.id,
          error: errMsg,
        });
        totalFetched++;
      }
    }

    if (totalFetched >= maxMessages) {
      // We've reached the limit; use whatever delta link we have so far
      deltaLink = response["@odata.deltaLink"] ?? "";
      break;
    }

    // Check for next page
    if (response["@odata.nextLink"]) {
      response = await client.followDeltaLink(response["@odata.nextLink"]);
    } else if (response["@odata.deltaLink"]) {
      // All pages consumed -- store the delta link
      deltaLink = response["@odata.deltaLink"];
      break;
    } else {
      break;
    }
  }

  log.info("Initial Outlook sync: fetched messages", {
    accountId,
    count: totalFetched,
  });

  return {
    accountId,
    newMessages,
    updatedMessages: 0,
    deletedMessages: 0,
    newDeltaLink: deltaLink,
    errors,
  };
}

/**
 * Perform an incremental sync using Microsoft Graph delta queries.
 * Only fetches changes since the last deltaLink.
 */
async function performIncrementalSync(
  accountId: string,
  client: OutlookClient,
  deltaLink: string,
): Promise<OutlookSyncResult> {
  const errors: Array<{ messageId: string; error: string }> = [];
  let newMessages = 0;
  let updatedMessages = 0;
  let deletedMessages = 0;
  let newDeltaLink = deltaLink;

  // Follow the delta link to get changes
  let response = await client.followDeltaLink(deltaLink);

  while (true) {
    for (const message of response.value) {
      // Check if this is a deletion marker
      const removed = (message as unknown as Record<string, unknown>)["@removed"];
      if (removed) {
        try {
          const existing = await prisma.email.findUnique({
            where: {
              accountId_providerMessageId: {
                accountId,
                providerMessageId: message.id,
              },
            },
          });
          if (existing) {
            await prisma.email.delete({ where: { id: existing.id } });
            deletedMessages++;

            // Clean up thread if empty
            const remainingEmails = await prisma.email.count({
              where: { threadId: existing.threadId },
            });
            if (remainingEmails === 0) {
              await prisma.emailThread.delete({
                where: { id: existing.threadId },
              });
            } else {
              await prisma.emailThread.update({
                where: { id: existing.threadId },
                data: { messageCount: remainingEmails },
              });
            }
          }
        } catch (error) {
          const errMsg = error instanceof Error ? error.message : String(error);
          errors.push({ messageId: message.id, error: errMsg });
        }
        continue;
      }

      // It's an added or modified message
      try {
        const existingEmail = await prisma.email.findUnique({
          where: {
            accountId_providerMessageId: {
              accountId,
              providerMessageId: message.id,
            },
          },
        });

        await upsertOutlookMessage(accountId, message);

        if (existingEmail) {
          updatedMessages++;
        } else {
          newMessages++;
        }
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        errors.push({ messageId: message.id, error: errMsg });
        log.error("Failed to upsert Outlook message during incremental sync", {
          accountId,
          messageId: message.id,
          error: errMsg,
        });
      }
    }

    // Follow next page or capture delta link
    if (response["@odata.nextLink"]) {
      response = await client.followDeltaLink(response["@odata.nextLink"]);
    } else if (response["@odata.deltaLink"]) {
      newDeltaLink = response["@odata.deltaLink"];
      break;
    } else {
      break;
    }
  }

  return {
    accountId,
    newMessages,
    updatedMessages,
    deletedMessages,
    newDeltaLink,
    errors,
  };
}

/**
 * Upsert a single Outlook message and its parent thread into the database.
 */
async function upsertOutlookMessage(
  accountId: string,
  outlookMessage: OutlookMessage,
): Promise<void> {
  const normalized = normalizeOutlookMessage(outlookMessage, accountId);

  // Determine if inbound
  const account = await prisma.emailAccount.findUnique({
    where: { id: accountId },
    select: { email: true },
  });
  const accountEmail = account?.email?.toLowerCase() ?? "";
  const isInbound = normalized.from.address.toLowerCase() !== accountEmail;

  // Collect all participants
  const allParticipants = new Set<string>();
  allParticipants.add(normalized.from.address);
  normalized.to.forEach((addr) => allParticipants.add(addr.address));
  normalized.cc.forEach((addr) => allParticipants.add(addr.address));

  // Upsert thread (grouped by conversationId)
  const thread = await prisma.emailThread.upsert({
    where: {
      accountId_providerThreadId: {
        accountId,
        providerThreadId: outlookMessage.conversationId,
      },
    },
    create: {
      accountId,
      providerThreadId: outlookMessage.conversationId,
      subject: normalized.subject || null,
      snippet: normalized.snippet || null,
      participants: Array.from(allParticipants),
      messageCount: 1,
      isRead: normalized.isRead,
      isDraft: normalized.isDraft,
      labels: normalized.labels,
      lastMessageAt: normalized.receivedAt,
    },
    update: {
      snippet: normalized.snippet || undefined,
      participants: Array.from(allParticipants),
      isRead: normalized.isRead,
      labels: normalized.labels,
      lastMessageAt: normalized.receivedAt,
    },
  });

  // Upsert email
  await prisma.email.upsert({
    where: {
      accountId_providerMessageId: {
        accountId,
        providerMessageId: outlookMessage.id,
      },
    },
    create: {
      threadId: thread.id,
      accountId,
      providerMessageId: outlookMessage.id,
      from: formatEmailAddress(normalized.from),
      fromEmail: normalized.from.address,
      fromName: normalized.from.name || null,
      to: normalized.to.map(formatEmailAddress),
      cc: normalized.cc.map(formatEmailAddress),
      bcc: normalized.bcc.map(formatEmailAddress),
      replyTo: outlookMessage.replyTo?.[0]?.emailAddress?.address || null,
      subject: normalized.subject || null,
      bodyText: normalized.bodyText || null,
      bodyHtml: normalized.bodyHtml || null,
      snippet: normalized.snippet || null,
      headers: normalized.headers ?? {},
      isRead: normalized.isRead,
      isInbound,
      isDraft: normalized.isDraft,
      hasAttachments: outlookMessage.hasAttachments,
      receivedAt: normalized.receivedAt,
    },
    update: {
      isRead: normalized.isRead,
      snippet: normalized.snippet || undefined,
    },
  });

  // Update thread message count
  const messageCount = await prisma.email.count({
    where: { threadId: thread.id },
  });
  await prisma.emailThread.update({
    where: { id: thread.id },
    data: { messageCount },
  });
}
