/**
 * Outlook / Microsoft Graph Email Client
 *
 * Wraps the Microsoft Graph API for reading, sending, and managing
 * email via Microsoft OAuth2 (Azure AD). Handles token refresh transparently.
 */

import type { OutlookMessage, OutlookThread, OutlookDeltaResponse } from "./types";
import { ProviderError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

/** OAuth2 configuration for Microsoft Graph */
const OUTLOOK_OAUTH_CONFIG = {
  clientId: process.env.OUTLOOK_CLIENT_ID ?? "",
  clientSecret: process.env.OUTLOOK_CLIENT_SECRET ?? "",
  redirectUri: process.env.OUTLOOK_REDIRECT_URI ?? "",
  scopes: [
    "openid",
    "profile",
    "email",
    "Mail.Read",
    "Mail.Send",
    "Mail.ReadWrite",
    "offline_access",
    "User.Read",
  ],
  tenantId: "common",
};

/** Options for listing messages */
export interface ListMessagesOptions {
  top?: number;
  skip?: number;
  filter?: string;
  orderBy?: string;
  select?: string[];
}

/** Options for listing threads (conversation groups) */
export interface ListThreadsOptions {
  top?: number;
  skip?: number;
  filter?: string;
}

/** Paginated response wrapper */
export interface PaginatedResponse<T> {
  items: T[];
  nextLink?: string;
  totalCount?: number;
}

/**
 * Microsoft Graph email client that handles OAuth2 authentication
 * and provides methods for interacting with Outlook email.
 */
export class OutlookClient {
  private accessToken: string;
  private refreshToken?: string;
  private readonly baseUrl = "https://graph.microsoft.com/v1.0";

  constructor(accessToken: string, refreshToken?: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  /**
   * Generate the Microsoft OAuth2 authorization URL.
   */
  static getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: OUTLOOK_OAUTH_CONFIG.clientId,
      redirect_uri: OUTLOOK_OAUTH_CONFIG.redirectUri,
      response_type: "code",
      scope: OUTLOOK_OAUTH_CONFIG.scopes.join(" "),
      response_mode: "query",
      ...(state ? { state } : {}),
    });
    return `https://login.microsoftonline.com/${OUTLOOK_OAUTH_CONFIG.tenantId}/oauth2/v2.0/authorize?${params.toString()}`;
  }

  /**
   * Exchange an authorization code for access and refresh tokens.
   */
  static async exchangeCode(
    code: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresIn: number; scopes: string[] }> {
    const response = await fetch(
      `https://login.microsoftonline.com/${OUTLOOK_OAUTH_CONFIG.tenantId}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: OUTLOOK_OAUTH_CONFIG.clientId,
          client_secret: OUTLOOK_OAUTH_CONFIG.clientSecret,
          redirect_uri: OUTLOOK_OAUTH_CONFIG.redirectUri,
          grant_type: "authorization_code",
          scope: OUTLOOK_OAUTH_CONFIG.scopes.join(" "),
        }).toString(),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Outlook token exchange failed", { status: response.status, body: errorBody });
      throw new ProviderError("Outlook", "Failed to exchange authorization code for tokens");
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
      throw new ProviderError("Outlook", "No refresh token available");
    }

    const response = await fetch(
      `https://login.microsoftonline.com/${OUTLOOK_OAUTH_CONFIG.tenantId}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          refresh_token: this.refreshToken,
          client_id: OUTLOOK_OAUTH_CONFIG.clientId,
          client_secret: OUTLOOK_OAUTH_CONFIG.clientSecret,
          grant_type: "refresh_token",
          scope: OUTLOOK_OAUTH_CONFIG.scopes.join(" "),
        }).toString(),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Outlook token refresh failed", { status: response.status, body: errorBody });
      throw new ProviderError("Outlook", "Failed to refresh access token");
    }

    const data = await response.json();
    this.accessToken = data.access_token;

    // Microsoft may also return a new refresh token
    if (data.refresh_token) {
      this.refreshToken = data.refresh_token;
    }

    return data.access_token;
  }

  /**
   * List messages in the user's mailbox.
   */
  async listMessages(
    options?: ListMessagesOptions,
  ): Promise<PaginatedResponse<OutlookMessage>> {
    const params = new URLSearchParams();
    if (options?.top) params.set("$top", String(options.top));
    if (options?.skip) params.set("$skip", String(options.skip));
    if (options?.filter) params.set("$filter", options.filter);
    if (options?.orderBy) params.set("$orderby", options.orderBy);
    if (options?.select && options.select.length > 0) {
      params.set("$select", options.select.join(","));
    }

    const queryString = params.toString();
    const path = `/me/messages${queryString ? `?${queryString}` : ""}`;
    const data = await this.request<{
      value: OutlookMessage[];
      "@odata.nextLink"?: string;
      "@odata.count"?: number;
    }>(path);

    return {
      items: data.value ?? [],
      nextLink: data["@odata.nextLink"],
      totalCount: data["@odata.count"],
    };
  }

  /**
   * Get a single message by ID.
   */
  async getMessage(messageId: string): Promise<OutlookMessage> {
    return this.request<OutlookMessage>(
      `/me/messages/${encodeURIComponent(messageId)}`,
    );
  }

  /**
   * List conversation threads (grouped by conversationId).
   * Microsoft Graph does not have a direct "threads" endpoint, so we
   * fetch messages and group them by conversationId.
   */
  async listThreads(
    options?: ListThreadsOptions,
  ): Promise<PaginatedResponse<OutlookThread>> {
    const params = new URLSearchParams();
    if (options?.top) params.set("$top", String(options.top));
    if (options?.skip) params.set("$skip", String(options.skip));
    if (options?.filter) params.set("$filter", options.filter);
    params.set("$orderby", "receivedDateTime desc");

    const queryString = params.toString();
    const path = `/me/messages${queryString ? `?${queryString}` : ""}`;
    const data = await this.request<{
      value: OutlookMessage[];
      "@odata.nextLink"?: string;
    }>(path);

    // Group messages by conversationId
    const conversationMap = new Map<string, OutlookMessage[]>();
    for (const message of data.value ?? []) {
      const existing = conversationMap.get(message.conversationId) ?? [];
      existing.push(message);
      conversationMap.set(message.conversationId, existing);
    }

    const threads: OutlookThread[] = [];
    const entries = Array.from(conversationMap.entries());
    for (const entry of entries) {
      const conversationId = entry[0];
      const messages = entry[1];

      // Sort messages chronologically within thread
      messages.sort(
        (a: OutlookMessage, b: OutlookMessage) =>
          new Date(a.receivedDateTime).getTime() -
          new Date(b.receivedDateTime).getTime(),
      );

      threads.push({
        conversationId,
        subject: messages[0].subject,
        messages,
        lastMessageReceivedDateTime:
          messages[messages.length - 1].receivedDateTime,
      });
    }

    // Sort threads by most recent message
    threads.sort(
      (a: OutlookThread, b: OutlookThread) =>
        new Date(b.lastMessageReceivedDateTime).getTime() -
        new Date(a.lastMessageReceivedDateTime).getTime(),
    );

    return {
      items: threads,
      nextLink: data["@odata.nextLink"],
    };
  }

  /**
   * Get all messages in a conversation thread.
   */
  async getThread(conversationId: string): Promise<OutlookThread> {
    const data = await this.request<{
      value: OutlookMessage[];
    }>(
      `/me/messages?$filter=conversationId eq '${encodeURIComponent(conversationId)}'&$orderby=receivedDateTime asc`,
    );

    const messages = data.value ?? [];

    if (messages.length === 0) {
      throw new ProviderError(
        "Outlook",
        `No messages found for conversation ${conversationId}`,
      );
    }

    return {
      conversationId,
      subject: messages[0].subject,
      messages,
      lastMessageReceivedDateTime:
        messages[messages.length - 1].receivedDateTime,
    };
  }

  /** Get the current (possibly refreshed) access token value. */
  getAccessToken(): string {
    return this.accessToken;
  }

  /** Get the current refresh token (may have been rotated). */
  getRefreshToken(): string | undefined {
    return this.refreshToken;
  }

  /**
   * Start a delta query for messages in the inbox.
   * Returns the first page of messages and a deltaLink or nextLink for subsequent calls.
   */
  async startDeltaQuery(): Promise<OutlookDeltaResponse> {
    return this.request<OutlookDeltaResponse>(
      "/me/mailFolders/inbox/messages/delta?$orderby=receivedDateTime+desc",
    );
  }

  /**
   * Follow a delta/next link (which is a full URL, not a relative path).
   * Used for paging through delta query results and for incremental sync.
   */
  async followDeltaLink(fullUrl: string): Promise<OutlookDeltaResponse> {
    return this.requestFullUrl<OutlookDeltaResponse>(fullUrl);
  }

  /**
   * Get the current user's profile information.
   */
  async getProfile(): Promise<{ displayName: string; mail: string; userPrincipalName: string }> {
    return this.request<{ displayName: string; mail: string; userPrincipalName: string }>(
      "/me",
    );
  }

  /**
   * Make an authenticated request to a full URL (for delta/next links).
   * Automatically retries with a refreshed token on 401.
   */
  private async requestFullUrl<T>(
    fullUrl: string,
    options?: RequestInit,
  ): Promise<T> {
    const doFetch = async (token: string): Promise<Response> => {
      return fetch(fullUrl, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...options?.headers,
        },
      });
    };

    let response = await doFetch(this.accessToken);

    if (response.status === 401 && this.refreshToken) {
      log.info("Outlook access token expired during delta request, refreshing");
      try {
        await this.refreshAccessToken();
        response = await doFetch(this.accessToken);
      } catch (refreshError) {
        throw new ProviderError(
          "Outlook",
          "Access token expired and refresh failed during delta query",
          refreshError instanceof Error ? refreshError : undefined,
        );
      }
    }

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Outlook delta request failed", {
        url: fullUrl,
        status: response.status,
        body: errorBody,
      });
      throw new ProviderError(
        "Outlook",
        `Delta request failed with status ${response.status}: ${errorBody}`,
      );
    }

    return response.json() as Promise<T>;
  }

  /**
   * Make an authenticated request to the Microsoft Graph API.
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
      log.info("Outlook access token expired, refreshing", { path });
      try {
        await this.refreshAccessToken();
        response = await doFetch(this.accessToken);
      } catch (refreshError) {
        throw new ProviderError(
          "Outlook",
          "Access token expired and refresh failed",
          refreshError instanceof Error ? refreshError : undefined,
        );
      }
    }

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Outlook API request failed", {
        path,
        status: response.status,
        body: errorBody,
      });
      throw new ProviderError(
        "Outlook",
        `API request failed with status ${response.status}: ${errorBody}`,
      );
    }

    return response.json() as Promise<T>;
  }
}
