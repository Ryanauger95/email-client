/**
 * Gmail API Client
 *
 * Wraps the Gmail REST API (v1) for reading, sending, and managing
 * email via Google OAuth2. Handles token refresh transparently.
 */

import type { GmailMessage, GmailThread, GmailHistoryListResponse } from "./types";
import { ProviderError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

/** OAuth2 configuration for Gmail */
const GMAIL_OAUTH_CONFIG = {
  clientId: process.env.GMAIL_CLIENT_ID ?? "",
  clientSecret: process.env.GMAIL_CLIENT_SECRET ?? "",
  redirectUri: process.env.GMAIL_REDIRECT_URI ?? "",
  scopes: [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/gmail.modify",
  ],
};

/** Options for listing messages */
export interface ListMessagesOptions {
  maxResults?: number;
  pageToken?: string;
  query?: string;
  labelIds?: string[];
}

/** Options for listing threads */
export interface ListThreadsOptions {
  maxResults?: number;
  pageToken?: string;
  query?: string;
  labelIds?: string[];
}

/** Paginated response wrapper */
export interface PaginatedResponse<T> {
  items: T[];
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

/**
 * Gmail API client that handles OAuth2 authentication and
 * provides methods for interacting with the Gmail API.
 */
export class GmailClient {
  private accessToken: string;
  private refreshToken?: string;
  private readonly baseUrl = "https://gmail.googleapis.com/gmail/v1";

  constructor(accessToken: string, refreshToken?: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  /**
   * Generate the Google OAuth2 authorization URL.
   * The user should be redirected to this URL to grant access.
   */
  static getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: GMAIL_OAUTH_CONFIG.clientId,
      redirect_uri: GMAIL_OAUTH_CONFIG.redirectUri,
      response_type: "code",
      scope: GMAIL_OAUTH_CONFIG.scopes.join(" "),
      access_type: "offline",
      prompt: "consent",
      ...(state ? { state } : {}),
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * Exchange an authorization code for access and refresh tokens.
   */
  static async exchangeCode(
    code: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresIn: number; scopes: string[] }> {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GMAIL_OAUTH_CONFIG.clientId,
        client_secret: GMAIL_OAUTH_CONFIG.clientSecret,
        redirect_uri: GMAIL_OAUTH_CONFIG.redirectUri,
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Gmail token exchange failed", { status: response.status, body: errorBody });
      throw new ProviderError("Gmail", "Failed to exchange authorization code for tokens");
    }

    const data = await response.json();

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      scopes: typeof data.scope === "string" ? data.scope.split(" ") : [],
    };
  }

  /**
   * Refresh the access token using the stored refresh token.
   */
  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new ProviderError("Gmail", "No refresh token available");
    }

    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        refresh_token: this.refreshToken,
        client_id: GMAIL_OAUTH_CONFIG.clientId,
        client_secret: GMAIL_OAUTH_CONFIG.clientSecret,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Gmail token refresh failed", { status: response.status, body: errorBody });
      throw new ProviderError("Gmail", "Failed to refresh access token");
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    return data.access_token;
  }

  /**
   * List messages in the user's mailbox.
   * Returns message stubs (id + threadId only). Use getMessage() for full content.
   */
  async listMessages(
    options?: ListMessagesOptions,
  ): Promise<PaginatedResponse<{ id: string; threadId: string }>> {
    const params = new URLSearchParams();
    if (options?.maxResults) params.set("maxResults", String(options.maxResults));
    if (options?.pageToken) params.set("pageToken", options.pageToken);
    if (options?.query) params.set("q", options.query);
    if (options?.labelIds) {
      for (const labelId of options.labelIds) {
        params.append("labelIds", labelId);
      }
    }

    const queryString = params.toString();
    const path = `/users/me/messages${queryString ? `?${queryString}` : ""}`;
    const data = await this.request<{
      messages?: Array<{ id: string; threadId: string }>;
      nextPageToken?: string;
      resultSizeEstimate?: number;
    }>(path);

    return {
      items: data.messages ?? [],
      nextPageToken: data.nextPageToken,
      resultSizeEstimate: data.resultSizeEstimate,
    };
  }

  /**
   * Get a single message by ID with full payload.
   */
  async getMessage(messageId: string): Promise<GmailMessage> {
    return this.request<GmailMessage>(
      `/users/me/messages/${encodeURIComponent(messageId)}?format=full`,
    );
  }

  /**
   * List threads in the user's mailbox.
   * Returns thread stubs. Use getThread() for full messages.
   */
  async listThreads(
    options?: ListThreadsOptions,
  ): Promise<PaginatedResponse<{ id: string; historyId: string; snippet: string }>> {
    const params = new URLSearchParams();
    if (options?.maxResults) params.set("maxResults", String(options.maxResults));
    if (options?.pageToken) params.set("pageToken", options.pageToken);
    if (options?.query) params.set("q", options.query);
    if (options?.labelIds) {
      for (const labelId of options.labelIds) {
        params.append("labelIds", labelId);
      }
    }

    const queryString = params.toString();
    const path = `/users/me/threads${queryString ? `?${queryString}` : ""}`;
    const data = await this.request<{
      threads?: Array<{ id: string; historyId: string; snippet: string }>;
      nextPageToken?: string;
      resultSizeEstimate?: number;
    }>(path);

    return {
      items: data.threads ?? [],
      nextPageToken: data.nextPageToken,
      resultSizeEstimate: data.resultSizeEstimate,
    };
  }

  /**
   * Get a single thread by ID with all messages.
   */
  async getThread(threadId: string): Promise<GmailThread> {
    return this.request<GmailThread>(
      `/users/me/threads/${encodeURIComponent(threadId)}?format=full`,
    );
  }

  /**
   * Get the user's Gmail profile (email address, messages total, etc.)
   */
  async getProfile(): Promise<{ emailAddress: string; messagesTotal: number; threadsTotal: number; historyId: string }> {
    return this.request<{ emailAddress: string; messagesTotal: number; threadsTotal: number; historyId: string }>(
      "/users/me/profile",
    );
  }

  /**
   * List history records since a given historyId.
   * Used for incremental sync to get only changes since last sync.
   */
  async listHistory(
    startHistoryId: string,
    pageToken?: string,
  ): Promise<GmailHistoryListResponse> {
    const params = new URLSearchParams({
      startHistoryId,
    });
    // Request all history types we care about
    params.append("historyTypes", "messageAdded");
    params.append("historyTypes", "messageDeleted");
    params.append("historyTypes", "labelAdded");
    params.append("historyTypes", "labelRemoved");
    if (pageToken) params.set("pageToken", pageToken);

    const data = await this.request<{
      history?: GmailHistoryListResponse["history"];
      nextPageToken?: string;
      historyId: string;
    }>(`/users/me/history?${params.toString()}`);

    return {
      history: data.history ?? [],
      nextPageToken: data.nextPageToken,
      historyId: data.historyId,
    };
  }

  /** Get the current (possibly refreshed) access token value. */
  getAccessToken(): string {
    return this.accessToken;
  }

  /**
   * Make an authenticated request to the Gmail API.
   * Automatically retries with a refreshed token on 401.
   */
  private async request<T>(
    path: string,
    options?: RequestInit,
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;

    const doFetch = async (token: string): Promise<Response> => {
      return fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...options?.headers,
        },
      });
    };

    let response = await doFetch(this.accessToken);

    // On 401, attempt a single token refresh and retry
    if (response.status === 401 && this.refreshToken) {
      log.info("Gmail access token expired, refreshing", { path });
      try {
        await this.refreshAccessToken();
        response = await doFetch(this.accessToken);
      } catch (refreshError) {
        throw new ProviderError(
          "Gmail",
          "Access token expired and refresh failed",
          refreshError instanceof Error ? refreshError : undefined,
        );
      }
    }

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Gmail API request failed", {
        path,
        status: response.status,
        body: errorBody,
      });
      throw new ProviderError(
        "Gmail",
        `API request failed with status ${response.status}: ${errorBody}`,
      );
    }

    return response.json() as Promise<T>;
  }
}
