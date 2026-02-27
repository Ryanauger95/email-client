/**
 * Outlook Send & Draft Operations
 *
 * Functions for sending emails and creating drafts via the Microsoft
 * Graph API. Uses the Graph mail send and draft endpoints.
 */

import type { OutlookMessage, OutlookRecipient } from "./types";
import { OutlookClient } from "./client";
import { log } from "@/lib/utils/logger";
import { ProviderError } from "@/lib/utils/errors";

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

const GRAPH_API_BASE = "https://graph.microsoft.com/v1.0";

/**
 * Convert email address strings to Outlook recipient format.
 */
function toRecipients(emails: string[]): OutlookRecipient[] {
  return emails.map((email) => ({
    emailAddress: { name: email, address: email },
  }));
}

/**
 * Make an authenticated request to Graph API with token refresh on 401.
 */
async function graphRequest(
  path: string,
  account: OutlookAccountCredentials,
  options: RequestInit,
): Promise<{ response: Response; newAccessToken?: string }> {
  const url = `${GRAPH_API_BASE}${path}`;

  const doFetch = (token: string) =>
    fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

  let response = await doFetch(account.accessToken);
  let newAccessToken: string | undefined;

  if (response.status === 401 && account.refreshToken) {
    log.info("Outlook send: access token expired, refreshing");
    const client = new OutlookClient(account.accessToken, account.refreshToken);
    const refreshed = await client.refreshAccessToken();
    newAccessToken = refreshed;
    response = await doFetch(refreshed);
  }

  if (!response.ok) {
    const errorBody = await response.text();
    log.error("Outlook send request failed", { status: response.status, body: errorBody });
    throw new ProviderError("Outlook", `Send failed with status ${response.status}: ${errorBody}`);
  }

  return { response, newAccessToken };
}

/**
 * Send an email via the Microsoft Graph API.
 */
export async function sendOutlookMessage(
  account: OutlookAccountCredentials,
  message: SendOutlookParams,
): Promise<OutlookMessage | void> {
  log.info("Sending Outlook message", {
    to: message.to,
    subject: message.subject,
    isReply: !!message.replyToMessageId,
  });

  // For replies to a specific message, use the reply endpoint
  if (message.replyToMessageId) {
    await graphRequest(
      `/me/messages/${encodeURIComponent(message.replyToMessageId)}/reply`,
      account,
      {
        method: "POST",
        body: JSON.stringify({
          message: {
            toRecipients: toRecipients(message.to),
            ...(message.cc && message.cc.length > 0 ? { ccRecipients: toRecipients(message.cc) } : {}),
            ...(message.bcc && message.bcc.length > 0 ? { bccRecipients: toRecipients(message.bcc) } : {}),
          },
          comment: message.body,
        }),
      },
    );
    log.info("Outlook reply sent via reply endpoint");
    return;
  }

  // For new messages, use /me/sendMail
  const payload = {
    message: {
      subject: message.subject,
      body: {
        contentType: message.contentType === "html" ? "HTML" : "Text",
        content: message.body,
      },
      toRecipients: toRecipients(message.to),
      ...(message.cc && message.cc.length > 0 ? { ccRecipients: toRecipients(message.cc) } : {}),
      ...(message.bcc && message.bcc.length > 0 ? { bccRecipients: toRecipients(message.bcc) } : {}),
    },
    saveToSentItems: true,
  };

  await graphRequest("/me/sendMail", account, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  log.info("Outlook message sent via sendMail");
}

/**
 * Create a draft in the user's Outlook account.
 */
export async function createOutlookDraft(
  account: OutlookAccountCredentials,
  draft: CreateOutlookDraftParams,
): Promise<{ draftId: string; message: OutlookMessage }> {
  log.info("Creating Outlook draft", { subject: draft.subject });

  const payload = {
    subject: draft.subject,
    body: {
      contentType: draft.contentType === "html" ? "HTML" : "Text",
      content: draft.body,
    },
    toRecipients: toRecipients(draft.to),
    ...(draft.cc && draft.cc.length > 0 ? { ccRecipients: toRecipients(draft.cc) } : {}),
    ...(draft.bcc && draft.bcc.length > 0 ? { bccRecipients: toRecipients(draft.bcc) } : {}),
  };

  const { response } = await graphRequest("/me/messages", account, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as OutlookMessage;
  log.info("Outlook draft created", { draftId: data.id });
  return { draftId: data.id, message: data };
}
