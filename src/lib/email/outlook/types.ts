/**
 * Outlook / Microsoft Graph Specific Types
 *
 * Type definitions that closely mirror the Microsoft Graph API
 * response shapes for mail resources. These are used internally
 * by the Outlook client and sync modules; they get normalized
 * into common types before reaching the rest of the app.
 */

/** An Outlook message as returned by the Graph API */
export interface OutlookMessage {
  id: string;
  conversationId: string;
  conversationIndex: string;
  subject: string;
  bodyPreview: string;
  body: OutlookMessageBody;
  from: OutlookRecipient;
  toRecipients: OutlookRecipient[];
  ccRecipients: OutlookRecipient[];
  bccRecipients: OutlookRecipient[];
  replyTo: OutlookRecipient[];
  receivedDateTime: string;
  sentDateTime: string;
  hasAttachments: boolean;
  importance: "low" | "normal" | "high";
  isRead: boolean;
  isDraft: boolean;
  internetMessageId: string;
  parentFolderId: string;
  categories: string[];
  flag: OutlookFlag;
}

/** Message body content */
export interface OutlookMessageBody {
  contentType: "text" | "html";
  content: string;
}

/** An email recipient */
export interface OutlookRecipient {
  emailAddress: {
    name: string;
    address: string;
  };
}

/** Follow-up flag status */
export interface OutlookFlag {
  flagStatus: "notFlagged" | "flagged" | "complete";
}

/** A grouping of messages by conversation (simulated thread) */
export interface OutlookThread {
  conversationId: string;
  subject: string;
  messages: OutlookMessage[];
  lastMessageReceivedDateTime: string;
}

/** Mail folder metadata */
export interface OutlookMailFolder {
  id: string;
  displayName: string;
  parentFolderId: string;
  childFolderCount: number;
  totalItemCount: number;
  unreadItemCount: number;
}

/** Sync state tracking for an Outlook account */
export interface OutlookSyncState {
  accountId: string;
  /** The delta link for incremental sync via Graph delta queries */
  deltaLink: string;
  /** Timestamp of the last successful sync */
  lastSyncedAt: Date;
  /** Total number of messages synced */
  totalMessagesSynced: number;
  /** Whether the initial full sync has been completed */
  initialSyncComplete: boolean;
}

/** Delta query response from Microsoft Graph */
export interface OutlookDeltaResponse {
  value: OutlookMessage[];
  "@odata.nextLink"?: string;
  "@odata.deltaLink"?: string;
}
