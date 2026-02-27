/**
 * Email Normalization
 *
 * Transforms provider-specific email formats into the shared
 * NormalizedEmail and NormalizedThread types. This ensures the
 * rest of the application works with a consistent email format
 * regardless of the underlying provider.
 */

import type { GmailMessage, GmailThread, GmailMessagePayload } from "../gmail/types";
import type { OutlookMessage, OutlookThread } from "../outlook/types";
import type { NormalizedEmail, NormalizedThread, EmailAddress, EmailAttachment } from "./types";
import { EmailProvider } from "./types";

/**
 * Normalize a Gmail message into the common NormalizedEmail format.
 *
 * @param message - The raw Gmail API message
 * @param accountId - The local account ID this message belongs to
 * @returns A normalized email object
 */
export function normalizeGmailMessage(
  message: GmailMessage,
  accountId: string,
): NormalizedEmail {
  const headers = extractGmailHeaders(message.payload);

  const from = parseEmailAddress(headers["From"] ?? headers["from"] ?? "");
  const to = parseEmailAddressList(headers["To"] ?? headers["to"] ?? "");
  const cc = parseEmailAddressList(headers["Cc"] ?? headers["cc"] ?? "");
  const bcc = parseEmailAddressList(headers["Bcc"] ?? headers["bcc"] ?? "");
  const subject = headers["Subject"] ?? headers["subject"] ?? null;
  const date = headers["Date"] ?? headers["date"] ?? "";
  const messageId = headers["Message-ID"] ?? headers["Message-Id"] ?? headers["message-id"] ?? "";
  const inReplyTo = headers["In-Reply-To"] ?? headers["in-reply-to"] ?? "";
  const references = headers["References"] ?? headers["references"] ?? "";

  const bodyParts = extractGmailBody(message.payload);
  const attachments = extractGmailAttachments(message.payload);

  const receivedAt = date
    ? new Date(date)
    : new Date(parseInt(message.internalDate, 10));

  // Ensure valid date
  const safeReceivedAt = isNaN(receivedAt.getTime())
    ? new Date(parseInt(message.internalDate, 10))
    : receivedAt;

  const isRead = !message.labelIds.includes("UNREAD");
  const isDraft = message.labelIds.includes("DRAFT");

  const rawHeaders: Record<string, string> = {};
  if (messageId) rawHeaders["Message-ID"] = messageId;
  if (inReplyTo) rawHeaders["In-Reply-To"] = inReplyTo;
  if (references) rawHeaders["References"] = references;

  return {
    id: "",
    providerMessageId: message.id,
    threadId: message.threadId,
    provider: EmailProvider.GMAIL,
    from,
    to,
    cc,
    bcc,
    subject: subject ?? "",
    bodyText: bodyParts.text ?? "",
    bodyHtml: bodyParts.html ?? undefined,
    snippet: message.snippet ?? "",
    sentAt: safeReceivedAt,
    receivedAt: safeReceivedAt,
    isRead,
    isDraft,
    labels: message.labelIds ?? [],
    attachments,
    headers: rawHeaders,
  };
}

/**
 * Normalize an Outlook message into the common NormalizedEmail format.
 *
 * @param message - The raw Microsoft Graph API message
 * @param accountId - The local account ID this message belongs to
 * @returns A normalized email object
 */
export function normalizeOutlookMessage(
  message: OutlookMessage,
  accountId: string,
): NormalizedEmail {
  const from: EmailAddress = message.from
    ? {
        name: message.from.emailAddress.name || undefined,
        address: message.from.emailAddress.address,
      }
    : { address: "" };

  const to = (message.toRecipients ?? []).map(mapOutlookRecipient);
  const cc = (message.ccRecipients ?? []).map(mapOutlookRecipient);
  const bcc = (message.bccRecipients ?? []).map(mapOutlookRecipient);

  const isHtml = message.body?.contentType === "html";
  const bodyHtml = isHtml ? message.body.content : undefined;
  const bodyText = isHtml
    ? stripHtmlTags(message.body.content)
    : message.body?.content ?? "";

  const receivedAt = message.receivedDateTime
    ? new Date(message.receivedDateTime)
    : new Date();

  const sentAt = message.sentDateTime
    ? new Date(message.sentDateTime)
    : receivedAt;

  // Map categories and folder info to labels
  const labels: string[] = [...(message.categories ?? [])];
  if (message.flag?.flagStatus === "flagged") {
    labels.push("FLAGGED");
  }

  const rawHeaders: Record<string, string> = {};
  if (message.internetMessageId) {
    rawHeaders["Message-ID"] = message.internetMessageId;
  }

  return {
    id: "",
    providerMessageId: message.id,
    threadId: message.conversationId,
    provider: EmailProvider.OUTLOOK,
    from,
    to,
    cc,
    bcc,
    subject: message.subject ?? "",
    bodyText,
    bodyHtml,
    snippet: message.bodyPreview ?? "",
    sentAt,
    receivedAt,
    isRead: message.isRead ?? false,
    isDraft: message.isDraft ?? false,
    labels,
    attachments: [],
    headers: rawHeaders,
  };
}

/**
 * Normalize a Gmail thread into the common NormalizedThread format.
 *
 * @param thread - The raw Gmail API thread
 * @param accountId - The local account ID this thread belongs to
 * @returns A normalized thread object
 */
export function normalizeGmailThread(
  thread: GmailThread,
  accountId: string,
): NormalizedThread {
  const messages = (thread.messages ?? []).map((msg) =>
    normalizeGmailMessage(msg, accountId),
  );

  messages.sort(
    (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime(),
  );

  const participants = extractUniqueParticipants(messages);
  const lastMessage = messages[messages.length - 1];
  const firstMessage = messages[0];
  const hasUnread = messages.some((m) => !m.isRead);

  return {
    id: "",
    providerThreadId: thread.id,
    provider: EmailProvider.GMAIL,
    accountId,
    subject: firstMessage?.subject ?? "",
    messages,
    participants,
    snippet: lastMessage?.snippet ?? "",
    lastMessageAt: lastMessage?.receivedAt ?? new Date(),
    hasUnread,
    messageCount: messages.length,
  };
}

/**
 * Normalize an Outlook conversation thread into the common NormalizedThread format.
 *
 * @param thread - The Outlook thread (grouped by conversationId)
 * @param accountId - The local account ID this thread belongs to
 * @returns A normalized thread object
 */
export function normalizeOutlookThread(
  thread: OutlookThread,
  accountId: string,
): NormalizedThread {
  const messages = (thread.messages ?? []).map((msg) =>
    normalizeOutlookMessage(msg, accountId),
  );

  messages.sort(
    (a, b) => a.receivedAt.getTime() - b.receivedAt.getTime(),
  );

  const participants = extractUniqueParticipants(messages);
  const lastMessage = messages[messages.length - 1];
  const hasUnread = messages.some((m) => !m.isRead);

  return {
    id: "",
    providerThreadId: thread.conversationId,
    provider: EmailProvider.OUTLOOK,
    accountId,
    subject: thread.subject ?? messages[0]?.subject ?? "",
    messages,
    participants,
    snippet: lastMessage?.snippet ?? "",
    lastMessageAt: lastMessage?.receivedAt ?? new Date(thread.lastMessageReceivedDateTime),
    hasUnread,
    messageCount: messages.length,
  };
}

/**
 * Parse a raw email address string like "John Doe <john@example.com>"
 * into an EmailAddress object.
 *
 * @param raw - The raw address string
 * @returns Parsed email address with optional name
 */
export function parseEmailAddress(raw: string): EmailAddress {
  if (!raw || !raw.trim()) {
    return { address: "" };
  }

  const trimmed = raw.trim();

  // Format: "Name <email@example.com>"
  const angleBracketMatch = trimmed.match(/^(.+?)\s*<([^>]+)>$/);
  if (angleBracketMatch) {
    const name = angleBracketMatch[1].replace(/^["']|["']$/g, "").trim();
    return {
      name: name || undefined,
      address: angleBracketMatch[2].trim(),
    };
  }

  // Format: "<email@example.com>"
  const bareAngleMatch = trimmed.match(/^<([^>]+)>$/);
  if (bareAngleMatch) {
    return { address: bareAngleMatch[1].trim() };
  }

  // Format: "email@example.com"
  return { address: trimmed };
}

/**
 * Format an EmailAddress back to a display string.
 *
 * @param addr - The EmailAddress to format
 * @returns Formatted string like "Name <email>" or just "email"
 */
export function formatEmailAddress(addr: EmailAddress): string {
  if (addr.name) {
    return `${addr.name} <${addr.address}>`;
  }
  return addr.address;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Parse a comma-separated list of email addresses.
 */
function parseEmailAddressList(raw: string): EmailAddress[] {
  if (!raw || !raw.trim()) return [];

  // Split on commas, but be aware of commas inside quoted names
  const addresses: string[] = [];
  let current = "";
  let inQuotes = false;
  let angleBracketDepth = 0;

  for (const char of raw) {
    if (char === '"') {
      inQuotes = !inQuotes;
      current += char;
    } else if (char === "<") {
      angleBracketDepth++;
      current += char;
    } else if (char === ">") {
      angleBracketDepth = Math.max(0, angleBracketDepth - 1);
      current += char;
    } else if (char === "," && !inQuotes && angleBracketDepth === 0) {
      if (current.trim()) {
        addresses.push(current.trim());
      }
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) {
    addresses.push(current.trim());
  }

  return addresses.map(parseEmailAddress);
}

/**
 * Extract headers from a Gmail message payload into a simple key-value map.
 */
function extractGmailHeaders(
  payload: GmailMessagePayload,
): Record<string, string> {
  const headers: Record<string, string> = {};
  if (payload?.headers) {
    for (const header of payload.headers) {
      headers[header.name] = header.value;
    }
  }
  return headers;
}

/**
 * Recursively extract body text and HTML from Gmail message parts.
 * Gmail uses base64url encoding for body data.
 */
function extractGmailBody(
  payload: GmailMessagePayload,
): { text: string | null; html: string | null } {
  let text: string | null = null;
  let html: string | null = null;

  // Simple message (no parts)
  if (!payload.parts && payload.body?.data) {
    const decoded = decodeBase64Url(payload.body.data);
    if (payload.mimeType === "text/plain") {
      text = decoded;
    } else if (payload.mimeType === "text/html") {
      html = decoded;
    }
    return { text, html };
  }

  // Multipart message - walk the parts recursively
  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === "text/plain" && part.body?.data && !text) {
        text = decodeBase64Url(part.body.data);
      } else if (part.mimeType === "text/html" && part.body?.data && !html) {
        html = decodeBase64Url(part.body.data);
      } else if (
        part.mimeType?.startsWith("multipart/") &&
        part.parts
      ) {
        // Recurse into nested multipart
        const nested = extractGmailBody(part);
        if (!text && nested.text) text = nested.text;
        if (!html && nested.html) html = nested.html;
      }
    }
  }

  return { text, html };
}

/**
 * Extract attachment metadata from Gmail message parts.
 */
function extractGmailAttachments(
  payload: GmailMessagePayload,
): EmailAttachment[] {
  const attachments: EmailAttachment[] = [];

  function walkParts(parts: GmailMessagePayload[] | undefined): void {
    if (!parts) return;

    for (const part of parts) {
      // A part with a filename and an attachmentId is an attachment
      if (part.filename && part.filename.length > 0 && part.body?.attachmentId) {
        attachments.push({
          id: part.body.attachmentId,
          filename: part.filename,
          mimeType: part.mimeType ?? "application/octet-stream",
          size: part.body.size ?? 0,
        });
      }

      // Recurse into nested parts
      if (part.parts) {
        walkParts(part.parts);
      }
    }
  }

  walkParts(payload.parts);
  return attachments;
}

/**
 * Decode a base64url-encoded string (used by Gmail API).
 */
function decodeBase64Url(data: string): string {
  // Replace base64url characters with standard base64
  const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(base64, "base64").toString("utf-8");
}

/**
 * Map an Outlook recipient to our EmailAddress format.
 */
function mapOutlookRecipient(
  recipient: { emailAddress: { name: string; address: string } },
): EmailAddress {
  return {
    name: recipient.emailAddress.name || undefined,
    address: recipient.emailAddress.address,
  };
}

/**
 * Strip HTML tags to produce plain text.
 */
function stripHtmlTags(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extract unique participants across all messages in a thread.
 */
function extractUniqueParticipants(messages: NormalizedEmail[]): EmailAddress[] {
  const seen = new Map<string, EmailAddress>();

  for (const msg of messages) {
    const addParticipant = (addr: EmailAddress) => {
      if (!addr.address) return;
      const key = addr.address.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, addr);
      } else if (addr.name && !seen.get(key)!.name) {
        // Update with a name if we have one and the existing entry does not
        seen.set(key, addr);
      }
    };

    addParticipant(msg.from);
    msg.to.forEach(addParticipant);
    msg.cc.forEach(addParticipant);
  }

  return Array.from(seen.values());
}
