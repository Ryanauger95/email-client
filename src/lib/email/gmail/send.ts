/**
 * Gmail Send & Draft Operations
 *
 * Functions for sending emails and creating drafts via the Gmail API.
 * Handles MIME message construction and base64url encoding.
 */

import type { GmailMessage } from "./types";

/** Parameters for composing and sending an email */
export interface SendGmailParams {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  /** "text" for plain text, "html" for HTML body */
  contentType?: "text" | "html";
  /** Thread ID to reply to (sets In-Reply-To and References headers) */
  threadId?: string;
  /** Message ID being replied to */
  inReplyTo?: string;
}

/** Parameters for creating a draft */
export interface CreateGmailDraftParams {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  contentType?: "text" | "html";
  threadId?: string;
}

/** Account credentials needed for sending */
interface GmailAccountCredentials {
  accessToken: string;
  refreshToken: string;
  emailAddress: string;
}

/**
 * Send an email via the Gmail API.
 *
 * @param account - The account credentials to send from
 * @param message - The message parameters
 * @returns The sent message as returned by Gmail
 */
export async function sendGmailMessage(
  account: GmailAccountCredentials,
  message: SendGmailParams,
): Promise<GmailMessage> {
  // TODO: Build a RFC 2822 MIME message from the params
  // TODO: Base64url-encode the raw message
  // TODO: POST to /users/me/messages/send with the raw message
  // TODO: If threadId is provided, include it to keep the thread together
  // TODO: Handle token refresh if needed
  // TODO: Return the sent message

  void account;
  void message;
  throw new Error("Not implemented: sendGmailMessage");
}

/**
 * Create a draft in the user's Gmail account.
 *
 * @param account - The account credentials
 * @param draft - The draft message parameters
 * @returns The created draft's message data
 */
export async function createGmailDraft(
  account: GmailAccountCredentials,
  draft: CreateGmailDraftParams,
): Promise<{ draftId: string; message: GmailMessage }> {
  // TODO: Build a RFC 2822 MIME message from the params
  // TODO: Base64url-encode the raw message
  // TODO: POST to /users/me/drafts with the message
  // TODO: Return the draft ID and message data

  void account;
  void draft;
  throw new Error("Not implemented: createGmailDraft");
}

/**
 * Build a RFC 2822 formatted email message string.
 *
 * @param params - The message parameters
 * @param fromAddress - The sender's email address
 * @returns The formatted MIME message string
 */
function buildMimeMessage(
  params: SendGmailParams | CreateGmailDraftParams,
  fromAddress: string,
): string {
  // TODO: Construct headers (From, To, Cc, Bcc, Subject, Content-Type)
  // TODO: Add In-Reply-To and References headers for replies
  // TODO: Add MIME-Version header
  // TODO: Combine headers and body with proper line endings

  void params;
  void fromAddress;
  throw new Error("Not implemented: buildMimeMessage");
}
