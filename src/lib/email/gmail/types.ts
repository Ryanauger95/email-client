/**
 * Gmail-Specific Types
 *
 * Type definitions that closely mirror the Gmail API response shapes.
 * These are used internally by the Gmail client and sync modules;
 * they get normalized into common types before reaching the rest of the app.
 */

/** A Gmail message as returned by the API */
export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  historyId: string;
  internalDate: string;
  payload: GmailMessagePayload;
  sizeEstimate: number;
  raw?: string;
}

/** The structured payload of a Gmail message */
export interface GmailMessagePayload {
  partId: string;
  mimeType: string;
  filename: string;
  headers: GmailHeader[];
  body: GmailMessageBody;
  parts?: GmailMessagePayload[];
}

/** A single header key-value pair */
export interface GmailHeader {
  name: string;
  value: string;
}

/** Message body data (base64url-encoded) */
export interface GmailMessageBody {
  attachmentId?: string;
  size: number;
  data?: string;
}

/** A Gmail thread containing multiple messages */
export interface GmailThread {
  id: string;
  historyId: string;
  messages: GmailMessage[];
}

/** Gmail label metadata */
export interface GmailLabel {
  id: string;
  name: string;
  type: "system" | "user";
  messageListVisibility?: "show" | "hide";
  labelListVisibility?: "labelShow" | "labelShowIfUnread" | "labelHide";
  color?: {
    textColor: string;
    backgroundColor: string;
  };
}

/** Sync state tracking for a Gmail account */
export interface GmailSyncState {
  accountId: string;
  /** The last known history ID for incremental sync */
  historyId: string;
  /** Timestamp of the last successful sync */
  lastSyncedAt: Date;
  /** Total number of messages synced */
  totalMessagesSynced: number;
  /** Whether the initial full sync has been completed */
  initialSyncComplete: boolean;
}

/** A history record from the Gmail history API */
export interface GmailHistoryRecord {
  id: string;
  messages?: GmailMessage[];
  messagesAdded?: Array<{ message: GmailMessage }>;
  messagesDeleted?: Array<{ message: GmailMessage }>;
  labelsAdded?: Array<{ message: GmailMessage; labelIds: string[] }>;
  labelsRemoved?: Array<{ message: GmailMessage; labelIds: string[] }>;
}

/** Response from the Gmail history.list endpoint */
export interface GmailHistoryListResponse {
  history: GmailHistoryRecord[];
  nextPageToken?: string;
  historyId: string;
}
