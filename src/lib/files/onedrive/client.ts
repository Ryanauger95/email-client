/**
 * OneDrive / Microsoft Graph Files Client
 *
 * Wraps the Microsoft Graph API for browsing, searching, and
 * downloading OneDrive files.
 */

import type { OneDriveItem, OneDriveItemList } from "./types";
import { ProviderError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

const ONEDRIVE_OAUTH_CONFIG = {
  clientId: process.env.MICROSOFT_CLIENT_ID ?? "",
  clientSecret: process.env.MICROSOFT_CLIENT_SECRET ?? "",
  redirectUri: process.env.MICROSOFT_ONEDRIVE_REDIRECT_URI ?? "",
  scopes: ["openid", "profile", "Files.Read", "Files.Read.All", "offline_access"],
  tenantId: process.env.MICROSOFT_TENANT_ID ?? "common",
};

export interface ListFilesOptions {
  top?: number;
  skip?: number;
  filter?: string;
  orderBy?: string;
  select?: string[];
  folderId?: string;
}

export class OneDriveClient {
  private accessToken: string;
  private refreshToken?: string;
  private readonly baseUrl = "https://graph.microsoft.com/v1.0";

  constructor(accessToken: string, refreshToken?: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  static getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: ONEDRIVE_OAUTH_CONFIG.clientId,
      redirect_uri: ONEDRIVE_OAUTH_CONFIG.redirectUri,
      response_type: "code",
      scope: ONEDRIVE_OAUTH_CONFIG.scopes.join(" "),
      response_mode: "query",
      ...(state ? { state } : {}),
    });
    return `https://login.microsoftonline.com/${ONEDRIVE_OAUTH_CONFIG.tenantId}/oauth2/v2.0/authorize?${params.toString()}`;
  }

  static async exchangeCode(
    code: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
    const response = await fetch(
      `https://login.microsoftonline.com/${ONEDRIVE_OAUTH_CONFIG.tenantId}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: ONEDRIVE_OAUTH_CONFIG.clientId,
          client_secret: ONEDRIVE_OAUTH_CONFIG.clientSecret,
          redirect_uri: ONEDRIVE_OAUTH_CONFIG.redirectUri,
          grant_type: "authorization_code",
          scope: ONEDRIVE_OAUTH_CONFIG.scopes.join(" "),
        }).toString(),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("OneDrive token exchange failed", { status: response.status, body: errorBody });
      throw new ProviderError("OneDrive", "Failed to exchange authorization code");
    }

    const data = await response.json();
    return { accessToken: data.access_token, refreshToken: data.refresh_token, expiresIn: data.expires_in };
  }

  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) throw new ProviderError("OneDrive", "No refresh token available");

    const response = await fetch(
      `https://login.microsoftonline.com/${ONEDRIVE_OAUTH_CONFIG.tenantId}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          refresh_token: this.refreshToken,
          client_id: ONEDRIVE_OAUTH_CONFIG.clientId,
          client_secret: ONEDRIVE_OAUTH_CONFIG.clientSecret,
          grant_type: "refresh_token",
          scope: ONEDRIVE_OAUTH_CONFIG.scopes.join(" "),
        }).toString(),
      },
    );

    if (!response.ok) throw new ProviderError("OneDrive", "Failed to refresh access token");

    const data = await response.json();
    this.accessToken = data.access_token;
    if (data.refresh_token) this.refreshToken = data.refresh_token;
    return data.access_token;
  }

  async listFiles(options?: ListFilesOptions): Promise<OneDriveItemList> {
    const basePath = options?.folderId
      ? `/me/drive/items/${encodeURIComponent(options.folderId)}/children`
      : "/me/drive/root/children";

    const params = new URLSearchParams();
    if (options?.top) params.set("$top", String(options.top));
    if (options?.skip) params.set("$skip", String(options.skip));
    if (options?.filter) params.set("$filter", options.filter);
    if (options?.orderBy) params.set("$orderby", options.orderBy);
    if (options?.select && options.select.length > 0) params.set("$select", options.select.join(","));

    const qs = params.toString();
    return this.request<OneDriveItemList>(`${basePath}${qs ? `?${qs}` : ""}`);
  }

  async getFile(itemId: string): Promise<OneDriveItem> {
    return this.request<OneDriveItem>(`/me/drive/items/${encodeURIComponent(itemId)}`);
  }

  async downloadFile(itemId: string): Promise<ArrayBuffer> {
    const url = `${this.baseUrl}/me/drive/items/${encodeURIComponent(itemId)}/content`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
      redirect: "follow",
    });
    if (!response.ok) throw new ProviderError("OneDrive", `Download failed: ${response.status}`);
    return response.arrayBuffer();
  }

  async searchFiles(query: string, maxResults?: number): Promise<OneDriveItem[]> {
    const params = maxResults ? `?$top=${maxResults}` : "";
    const data = await this.request<OneDriveItemList>(
      `/me/drive/root/search(q='${encodeURIComponent(query)}')${params}`,
    );
    return data.value;
  }

  getAccessToken(): string {
    return this.accessToken;
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const doFetch = (token: string) =>
      fetch(url, {
        ...options,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...options?.headers },
      });

    let response = await doFetch(this.accessToken);

    if (response.status === 401 && this.refreshToken) {
      log.info("OneDrive access token expired, refreshing");
      await this.refreshAccessToken();
      response = await doFetch(this.accessToken);
    }

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("OneDrive API request failed", { status: response.status, body: errorBody });
      throw new ProviderError("OneDrive", `API request failed: ${response.status}`);
    }

    return response.json() as Promise<T>;
  }
}
