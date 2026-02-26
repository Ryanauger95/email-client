/**
 * Outlook Send & Draft Operations
 *
 * Functions for sending emails and creating drafts via the Microsoft
 * Graph API. Uses the Graph mail send and draft endpoints.
 */

import type { OutlookMessage } from "./types";

/** Parameters for composing and sending an email */
export interface SendOutlookParams {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  /** "text" for plain text, "html" for HTML body */
  contentType?: "text" | "html";
  /** Conversation ID to reply within */
  conversationId?: string;
  /** Message ID being replied to */
  replyToMessageId?: string;
}

/** Parameters for creating a draft */
export interface CreateOutlookDraftParams {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  contentType?: "text" | "html";
  conversationId?: string;
}

/** Account credentials needed for sending */
interface OutlookAccountCredentials {
  accessToken: string;
  refreshToken: string;
  emailAddress: string;
}

/**
 * Send an email via the Microsoft Graph API.
 *
 * @param account - The account credentials to send from
 * @param message - The message parameters
 * @returns The sent message (or void — Graph /sendMail returns 202)
 */
export async function sendOutlookMessage(
  account: OutlookAccountCredentials,
  message: SendOutlookParams,
): Promise<OutlookMessage | void> {
  // TODO: Build the Graph API message payload:
  //   {
  //     message: {
  //       subject, body: { contentType, content },
  //       toRecipients, ccRecipients, bccRecipients
  //     },
  //     saveToSentItems: true
  //   }
  // TODO: If replyToMessageId, use /me/messages/{id}/reply instead
  // TODO: POST to /me/sendMail
  // TODO: Handle token refresh if needed

  void account;
  void message;
  throw new Error("Not implemented: sendOutlookMessage");
}

/**
 * Create a draft in the user's Outlook account.
 *
 * @param account - The account credentials
 * @param draft - The draft message parameters
 * @returns The created draft message data
 */
export async function createOutlookDraft(
  account: OutlookAccountCredentials,
  draft: CreateOutlookDraftParams,
): Promise<{ draftId: string; message: OutlookMessage }> {
  // TODO: Build the Graph API message payload
  // TODO: POST to /me/messages (creates a draft by default)
  // TODO: Return the draft ID and message data

  void account;
  void draft;
  throw new Error("Not implemented: createOutlookDraft");
}
