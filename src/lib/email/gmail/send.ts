/**
 * Gmail Send & Draft Operations
 *
 * Functions for sending emails and creating drafts via the Gmail API.
 * Handles MIME message construction and base64url encoding.
 */

import type { GmailMessage } from "./types";
import { GmailClient } from "./client";
import { log } from "@/lib/utils/logger";
import { ProviderError } from "@/lib/utils/errors";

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

const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1";

/**
 * Base64url-encode a string (RFC 4648 §5).
 */
function base64urlEncode(str: string): string {
  return Buffer.from(str, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Build a RFC 2822 formatted email message string.
 */
function buildMimeMessage(
  params: SendGmailParams | CreateGmailDraftParams,
  fromAddress: string,
): string {
  const lines: string[] = [];

  lines.push(`From: ${fromAddress}`);
  lines.push(`To: ${params.to.join(", ")}`);
  if (params.cc && params.cc.length > 0) {
    lines.push(`Cc: ${params.cc.join(", ")}`);
  }
  if (params.bcc && params.bcc.length > 0) {
    lines.push(`Bcc: ${params.bcc.join(", ")}`);
  }
  lines.push(`Subject: ${params.subject}`);
  lines.push("MIME-Version: 1.0");

  // Reply headers
  if ("inReplyTo" in params && params.inReplyTo) {
    lines.push(`In-Reply-To: ${params.inReplyTo}`);
    lines.push(`References: ${params.inReplyTo}`);
  }

  const contentType = params.contentType === "html" ? "text/html" : "text/plain";
  lines.push(`Content-Type: ${contentType}; charset=UTF-8`);

  // Blank line separates headers from body
  lines.push("");
  lines.push(params.body);

  return lines.join("\r\n");
}

/**
 * Make an authenticated request to Gmail API with token refresh on 401.
 */
async function gmailRequest<T>(
  path: string,
  account: GmailAccountCredentials,
  options: RequestInit,
): Promise<{ data: T; newAccessToken?: string }> {
  const url = `${GMAIL_API_BASE}${path}`;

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
    log.info("Gmail send: access token expired, refreshing");
    const client = new GmailClient(account.accessToken, account.refreshToken);
    const refreshed = await client.refreshAccessToken();
    newAccessToken = refreshed;
    response = await doFetch(refreshed);
  }

  if (!response.ok) {
    const errorBody = await response.text();
    log.error("Gmail send request failed", { status: response.status, body: errorBody });
    throw new ProviderError("Gmail", `Send failed with status ${response.status}: ${errorBody}`);
  }

  const data = (await response.json()) as T;
  return { data, newAccessToken };
}

/**
 * Send an email via the Gmail API.
 */
export async function sendGmailMessage(
  account: GmailAccountCredentials,
  message: SendGmailParams,
): Promise<GmailMessage> {
  log.info("Sending Gmail message", {
    to: message.to,
    subject: message.subject,
    hasThreadId: !!message.threadId,
  });

  const raw = base64urlEncode(buildMimeMessage(message, account.emailAddress));

  const body: Record<string, string> = { raw };
  if (message.threadId) {
    body.threadId = message.threadId;
  }

  const { data } = await gmailRequest<GmailMessage>(
    "/users/me/messages/send",
    account,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );

  log.info("Gmail message sent", { messageId: data.id, threadId: data.threadId });
  return data;
}

/**
 * Create a draft in the user's Gmail account.
 */
export async function createGmailDraft(
  account: GmailAccountCredentials,
  draft: CreateGmailDraftParams,
): Promise<{ draftId: string; message: GmailMessage }> {
  log.info("Creating Gmail draft", { subject: draft.subject });

  const raw = base64urlEncode(buildMimeMessage(draft, account.emailAddress));

  const body: Record<string, unknown> = {
    message: { raw },
  };
  if (draft.threadId) {
    (body.message as Record<string, string>).threadId = draft.threadId;
  }

  const { data } = await gmailRequest<{ id: string; message: GmailMessage }>(
    "/users/me/drafts",
    account,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );

  log.info("Gmail draft created", { draftId: data.id });
  return { draftId: data.id, message: data.message };
}
