/**
 * Email-related TypeScript types
 *
 * Core types for email threads, messages, attachments, accounts,
 * and related query/mutation parameters.
 */

// TODO: Align these types with the Prisma schema once models are finalized

/**
 * Supported email providers for OAuth connections.
 */
export type EmailProvider = "gmail" | "outlook";

/**
 * A connected email account (e.g. a user's Gmail inbox).
 */
export interface EmailAccount {
  id: string;
  userId: string;
  provider: EmailProvider;
  email: string;
  displayName: string | null;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: Date;
  syncCursor: string | null;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * An email attachment.
 */
export interface EmailAttachment {
  id: string;
  emailId: string;
  filename: string;
  mimeType: string;
  size: number;
  contentId: string | null;
  /** URL or storage key for retrieving the attachment data */
  url: string | null;
}

/**
 * A single email message within a thread.
 */
export interface Email {
  id: string;
  threadId: string;
  accountId: string;
  externalId: string;
  from: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  bodyText: string | null;
  bodyHtml: string | null;
  snippet: string | null;
  isRead: boolean;
  isStarred: boolean;
  receivedAt: Date;
  attachments: EmailAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * A thread (conversation) of email messages.
 */
export interface EmailThread {
  id: string;
  accountId: string;
  externalId: string;
  subject: string;
  snippet: string | null;
  participantEmails: string[];
  messageCount: number;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  lastMessageAt: Date;
  emails: Email[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Parameters for sending a new email or reply.
 */
export interface SendEmailParams {
  accountId: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  /** Thread ID if this is a reply */
  replyToThreadId?: string;
  /** Message ID being replied to */
  replyToMessageId?: string;
  attachments?: File[];
}

/**
 * Filters for querying individual emails.
 */
export interface EmailFilters {
  isRead?: boolean;
  isStarred?: boolean;
  from?: string;
  to?: string;
  search?: string;
  after?: Date;
  before?: Date;
  limit?: number;
  offset?: number;
}

/**
 * Filters for querying email threads.
 */
export interface ThreadFilters {
  isRead?: boolean;
  isStarred?: boolean;
  isArchived?: boolean;
  category?: string;
  search?: string;
  participantEmail?: string;
  after?: Date;
  before?: Date;
  limit?: number;
  offset?: number;
}
