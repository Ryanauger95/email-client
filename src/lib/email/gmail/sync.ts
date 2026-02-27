/**
 * Gmail Sync Engine
 *
 * Handles initial and incremental synchronization of Gmail messages
 * into the local database. Uses Gmail's history API for efficient
 * incremental syncs after the first full sync.
 */

import { GmailClient } from "./client";
import type { GmailMessage } from "./types";
import { normalizeGmailMessage, formatEmailAddress } from "../common/normalize";
import { prisma } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/encryption";
import { log } from "@/lib/utils/logger";
import { NotFoundError, ProviderError } from "@/lib/utils/errors";
import { DEFAULT_SYNC_CONFIG } from "@/lib/sync/types";

/** Result of a sync operation */
export interface GmailSyncResult {
  accountId: string;
  newMessages: number;
  updatedMessages: number;
  deletedMessages: number;
  newHistoryId: string;
  errors: Array<{ messageId: string; error: string }>;
}

/**
 * Sync a Gmail account -- chooses initial or incremental based on
 * whether a syncCursor (historyId) exists for the account.
 *
 * @param accountId - The email account ID to sync
 * @returns The sync result summary
 */
export async function syncGmailAccount(
  accountId: string,
): Promise<GmailSyncResult> {
  // Fetch the email account record
  const account = await prisma.emailAccount.findUnique({
    where: { id: accountId },
  });

  if (!account) {
    throw new NotFoundError("EmailAccount", accountId);
  }

  if (account.provider !== "gmail") {
    throw new ProviderError("Gmail", `Account ${accountId} is not a Gmail account`);
  }

  // Decrypt tokens
  const accessToken = decrypt(account.accessToken);
  const refreshToken = account.refreshToken ? decrypt(account.refreshToken) : undefined;

  // Create client
  const client = new GmailClient(accessToken, refreshToken);

  let result: GmailSyncResult;

  if (!account.syncCursor) {
    // Initial sync
    log.info("Starting initial Gmail sync", { accountId });
    result = await performInitialSync(accountId, client);
  } else {
    // Incremental sync
    log.info("Starting incremental Gmail sync", { accountId, historyId: account.syncCursor });
    try {
      result = await performIncrementalSync(accountId, client, account.syncCursor);
    } catch (error) {
      // If the historyId is invalid (e.g., too old), fall back to initial sync
      const errorMsg = error instanceof Error ? error.message : String(error);
      if (errorMsg.includes("404") || errorMsg.includes("historyId")) {
        log.warn("History ID invalid, falling back to initial sync", {
          accountId,
          error: errorMsg,
        });
        result = await performInitialSync(accountId, client);
      } else {
        throw error;
      }
    }
  }

  // If the client refreshed the token, persist the new encrypted token
  const currentAccessToken = client.getAccessToken();
  if (currentAccessToken !== accessToken) {
    await prisma.emailAccount.update({
      where: { id: accountId },
      data: { accessToken: encrypt(currentAccessToken) },
    });
  }

  // Update syncCursor and lastSyncAt
  await prisma.emailAccount.update({
    where: { id: accountId },
    data: {
      syncCursor: result.newHistoryId,
      lastSyncAt: new Date(),
    },
  });

  log.info("Gmail sync completed", {
    accountId,
    newMessages: result.newMessages,
    updatedMessages: result.updatedMessages,
    deletedMessages: result.deletedMessages,
    errors: result.errors.length,
  });

  return result;
}

/**
 * Perform an initial full sync of the Gmail account.
 * Lists recent messages and fetches full details, then upserts threads and emails.
 */
async function performInitialSync(
  accountId: string,
  client: GmailClient,
): Promise<GmailSyncResult> {
  const maxMessages = DEFAULT_SYNC_CONFIG.maxMessagesPerSync;
  const errors: Array<{ messageId: string; error: string }> = [];
  let newMessages = 0;

  // List message stubs (id + threadId only)
  const allMessageStubs: Array<{ id: string; threadId: string }> = [];
  let pageToken: string | undefined;

  while (allMessageStubs.length < maxMessages) {
    const remaining = maxMessages - allMessageStubs.length;
    const pageSize = Math.min(remaining, 100);

    const response = await client.listMessages({
      maxResults: pageSize,
      pageToken,
    });

    allMessageStubs.push(...response.items);

    if (!response.nextPageToken || allMessageStubs.length >= maxMessages) {
      break;
    }
    pageToken = response.nextPageToken;
  }

  log.info("Fetched message stubs for initial sync", {
    accountId,
    count: allMessageStubs.length,
  });

  // Fetch full message details in batches of 10 to avoid overwhelming the API
  const batchSize = 10;
  for (let i = 0; i < allMessageStubs.length; i += batchSize) {
    const batch = allMessageStubs.slice(i, i + batchSize);

    const fullMessages = await Promise.allSettled(
      batch.map((stub) => client.getMessage(stub.id)),
    );

    for (let j = 0; j < fullMessages.length; j++) {
      const result = fullMessages[j];
      if (result.status === "fulfilled") {
        try {
          await upsertGmailMessage(accountId, result.value);
          newMessages++;
        } catch (dbError) {
          const msgId = batch[j].id;
          const errMsg = dbError instanceof Error ? dbError.message : String(dbError);
          errors.push({ messageId: msgId, error: errMsg });
          log.error("Failed to upsert Gmail message", {
            accountId,
            messageId: msgId,
            error: errMsg,
          });
        }
      } else {
        const msgId = batch[j].id;
        errors.push({ messageId: msgId, error: result.reason?.message ?? "Fetch failed" });
        log.error("Failed to fetch Gmail message", {
          accountId,
          messageId: msgId,
          error: result.reason?.message,
        });
      }
    }
  }

  // Get the current historyId from the profile for future incremental syncs
  const profile = await client.getProfile();

  return {
    accountId,
    newMessages,
    updatedMessages: 0,
    deletedMessages: 0,
    newHistoryId: profile.historyId,
    errors,
  };
}

/**
 * Perform an incremental sync using Gmail's history API.
 * Only fetches changes since the last known historyId.
 */
async function performIncrementalSync(
  accountId: string,
  client: GmailClient,
  startHistoryId: string,
): Promise<GmailSyncResult> {
  const errors: Array<{ messageId: string; error: string }> = [];
  let newMessages = 0;
  let updatedMessages = 0;
  let deletedMessages = 0;
  let latestHistoryId = startHistoryId;

  // Collect all history records (paginated)
  const addedMessageIds = new Set<string>();
  const deletedMessageIds = new Set<string>();
  const labelChangedMessageIds = new Set<string>();

  let pageToken: string | undefined;
  do {
    const historyResponse = await client.listHistory(startHistoryId, pageToken);
    latestHistoryId = historyResponse.historyId;

    for (const record of historyResponse.history) {
      if (record.messagesAdded) {
        for (const added of record.messagesAdded) {
          addedMessageIds.add(added.message.id);
        }
      }
      if (record.messagesDeleted) {
        for (const deleted of record.messagesDeleted) {
          deletedMessageIds.add(deleted.message.id);
        }
      }
      if (record.labelsAdded) {
        for (const labelChange of record.labelsAdded) {
          labelChangedMessageIds.add(labelChange.message.id);
        }
      }
      if (record.labelsRemoved) {
        for (const labelChange of record.labelsRemoved) {
          labelChangedMessageIds.add(labelChange.message.id);
        }
      }
    }

    pageToken = historyResponse.nextPageToken;
  } while (pageToken);

  // Remove deleted messages from the added set (no point fetching them)
  Array.from(deletedMessageIds).forEach((deletedId) => {
    addedMessageIds.delete(deletedId);
  });

  // Process added messages - fetch full details and upsert
  const addedIds = Array.from(addedMessageIds);
  const batchSize = 10;
  for (let i = 0; i < addedIds.length; i += batchSize) {
    const batch = addedIds.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map((id) => client.getMessage(id)),
    );

    for (let j = 0; j < results.length; j++) {
      const result = results[j];
      if (result.status === "fulfilled") {
        try {
          await upsertGmailMessage(accountId, result.value);
          newMessages++;
        } catch (dbError) {
          const errMsg = dbError instanceof Error ? dbError.message : String(dbError);
          errors.push({ messageId: batch[j], error: errMsg });
        }
      } else {
        errors.push({
          messageId: batch[j],
          error: result.reason?.message ?? "Fetch failed",
        });
      }
    }
  }

  // Process label changes (for messages not already processed as new)
  const labelOnlyIds = Array.from(labelChangedMessageIds).filter(
    (id) => !addedMessageIds.has(id) && !deletedMessageIds.has(id),
  );
  for (let i = 0; i < labelOnlyIds.length; i += batchSize) {
    const batch = labelOnlyIds.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map((id) => client.getMessage(id)),
    );

    for (let j = 0; j < results.length; j++) {
      const result = results[j];
      if (result.status === "fulfilled") {
        try {
          await upsertGmailMessage(accountId, result.value);
          updatedMessages++;
        } catch (dbError) {
          const errMsg = dbError instanceof Error ? dbError.message : String(dbError);
          errors.push({ messageId: batch[j], error: errMsg });
        }
      }
    }
  }

  // Process deleted messages - remove from database
  for (const deletedId of Array.from(deletedMessageIds)) {
    try {
      const existing = await prisma.email.findUnique({
        where: {
          accountId_providerMessageId: {
            accountId,
            providerMessageId: deletedId,
          },
        },
      });
      if (existing) {
        await prisma.email.delete({
          where: { id: existing.id },
        });
        deletedMessages++;

        // Update the thread's message count
        const remainingEmails = await prisma.email.count({
          where: { threadId: existing.threadId },
        });
        if (remainingEmails === 0) {
          // Delete the thread if no emails remain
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
      errors.push({ messageId: deletedId, error: errMsg });
    }
  }

  return {
    accountId,
    newMessages,
    updatedMessages,
    deletedMessages,
    newHistoryId: latestHistoryId,
    errors,
  };
}

/**
 * Upsert a single Gmail message and its parent thread into the database.
 */
async function upsertGmailMessage(
  accountId: string,
  gmailMessage: GmailMessage,
): Promise<void> {
  const normalized = normalizeGmailMessage(gmailMessage, accountId);

  // Determine if this message is inbound or outbound
  // We check if the account email is in the from field
  const account = await prisma.emailAccount.findUnique({
    where: { id: accountId },
    select: { email: true },
  });
  const accountEmail = account?.email?.toLowerCase() ?? "";
  const isInbound = normalized.from.address.toLowerCase() !== accountEmail;

  // Collect all participants for the thread
  const allParticipants = new Set<string>();
  allParticipants.add(normalized.from.address);
  normalized.to.forEach((addr) => allParticipants.add(addr.address));
  normalized.cc.forEach((addr) => allParticipants.add(addr.address));

  // Upsert thread
  const thread = await prisma.emailThread.upsert({
    where: {
      accountId_providerThreadId: {
        accountId,
        providerThreadId: gmailMessage.threadId,
      },
    },
    create: {
      accountId,
      providerThreadId: gmailMessage.threadId,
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
        providerMessageId: gmailMessage.id,
      },
    },
    create: {
      threadId: thread.id,
      accountId,
      providerMessageId: gmailMessage.id,
      from: formatEmailAddress(normalized.from),
      fromEmail: normalized.from.address,
      fromName: normalized.from.name || null,
      to: normalized.to.map(formatEmailAddress),
      cc: normalized.cc.map(formatEmailAddress),
      bcc: normalized.bcc.map(formatEmailAddress),
      replyTo: normalized.headers?.["Reply-To"] || null,
      subject: normalized.subject || null,
      bodyText: normalized.bodyText || null,
      bodyHtml: normalized.bodyHtml || null,
      snippet: normalized.snippet || null,
      headers: normalized.headers ?? {},
      isRead: normalized.isRead,
      isInbound,
      isDraft: normalized.isDraft,
      hasAttachments: normalized.attachments.length > 0,
      receivedAt: normalized.receivedAt,
    },
    update: {
      isRead: normalized.isRead,
    },
  });

  // Upsert attachments
  for (const attachment of normalized.attachments) {
    // Find the email to get its DB id
    const email = await prisma.email.findUnique({
      where: {
        accountId_providerMessageId: {
          accountId,
          providerMessageId: gmailMessage.id,
        },
      },
      select: { id: true },
    });

    if (email) {
      await prisma.emailAttachment.upsert({
        where: {
          id: attachment.id, // Use provider attachment ID as lookup fallback
        },
        create: {
          emailId: email.id,
          filename: attachment.filename,
          mimeType: attachment.mimeType,
          size: attachment.size,
          providerAttachmentId: attachment.id,
          isInline: false,
        },
        update: {
          filename: attachment.filename,
          mimeType: attachment.mimeType,
          size: attachment.size,
        },
      });
    }
  }

  // Update thread message count
  const messageCount = await prisma.email.count({
    where: { threadId: thread.id },
  });
  await prisma.emailThread.update({
    where: { id: thread.id },
    data: { messageCount },
  });
}
