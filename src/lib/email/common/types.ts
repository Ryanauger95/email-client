/**
 * Shared Email Types
 *
 * Provider-agnostic email types used throughout the application.
 * All provider-specific messages are normalized into these types
 * before being stored or used by the business logic layer.
 */

/** Supported email provider types */
export enum EmailProvider {
  GMAIL = "gmail",
  OUTLOOK = "outlook",
}

/** A normalized email message, provider-agnostic */
export interface NormalizedEmail {
  /** Internal ID in our database */
  id: string;
  /** Provider-specific message ID */
  providerMessageId: string;
  /** The thread/conversation this message belongs to */
  threadId: string;
  /** Which provider this came from */
  provider: EmailProvider;
  /** Sender information */
  from: EmailAddress;
  /** Primary recipients */
  to: EmailAddress[];
  /** CC recipients */
  cc: EmailAddress[];
  /** BCC recipients (only visible for sent mail) */
  bcc: EmailAddress[];
  /** Email subject line */
  subject: string;
  /** Plain text body content */
  bodyText: string;
  /** HTML body content */
  bodyHtml?: string;
  /** Short preview/snippet of the message */
  snippet: string;
  /** When the email was sent */
  sentAt: Date;
  /** When the email was received */
  receivedAt: Date;
  /** Whether the email has been read */
  isRead: boolean;
  /** Whether this is a draft */
  isDraft: boolean;
  /** Labels/categories applied to this message */
  labels: string[];
  /** Attachment metadata */
  attachments: EmailAttachment[];
  /** Raw headers for advanced use */
  headers?: Record<string, string>;
}

/** An email address with optional display name */
export interface EmailAddress {
  name?: string;
  address: string;
}

/** Metadata about an email attachment */
export interface EmailAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
}

/** A normalized email thread/conversation */
export interface NormalizedThread {
  /** Internal ID in our database */
  id: string;
  /** Provider-specific thread/conversation ID */
  providerThreadId: string;
  /** Which provider this came from */
  provider: EmailProvider;
  /** The email account this thread belongs to */
  accountId: string;
  /** Subject of the thread (from first message) */
  subject: string;
  /** All messages in this thread, ordered chronologically */
  messages: NormalizedEmail[];
  /** All participants in the thread */
  participants: EmailAddress[];
  /** Snippet from the latest message */
  snippet: string;
  /** Timestamp of the latest message */
  lastMessageAt: Date;
  /** Whether any message in the thread is unread */
  hasUnread: boolean;
  /** Number of messages in the thread */
  messageCount: number;
}

/** Parameters for sending an email through any provider */
export interface SendEmailParams {
  /** The account ID to send from */
  accountId: string;
  /** Primary recipients */
  to: string[];
  /** CC recipients */
  cc?: string[];
  /** BCC recipients */
  bcc?: string[];
  /** Email subject */
  subject: string;
  /** Email body content */
  body: string;
  /** Content type of the body */
  contentType?: "text" | "html";
  /** Thread ID if this is a reply */
  threadId?: string;
  /** Message ID being replied to */
  inReplyTo?: string;
}

/** Result of a sync operation across any provider */
export interface SyncResult {
  accountId: string;
  provider: EmailProvider;
  newMessages: number;
  updatedMessages: number;
  deletedMessages: number;
  errors: Array<{ messageId: string; error: string }>;
  syncedAt: Date;
}
