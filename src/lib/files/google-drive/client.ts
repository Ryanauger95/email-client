/**
 * Google Drive API Client
 *
 * Wraps the Google Drive REST API (v3) for browsing, searching,
 * and downloading files. Used to provide file context for email
 * drafting and reference.
 */

import type { GoogleDriveFile, GoogleDriveFileList } from "./types";
import { GOOGLE_EXPORT_MIME_TYPES } from "./types";
import { ProviderError } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

/** OAuth2 configuration for Google Drive */
const GOOGLE_DRIVE_OAUTH_CONFIG = {
  clientId: process.env.GOOGLE_CLIENT_ID ?? "",
  clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  redirectUri: process.env.GOOGLE_DRIVE_REDIRECT_URI ?? "",
  scopes: [
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/drive.metadata.readonly",
  ],
};

/** Options for listing files */
export interface ListFilesOptions {
  pageSize?: number;
  pageToken?: string;
  query?: string;
  folderId?: string;
  orderBy?: string;
  fields?: string;
}

export class GoogleDriveClient {
  private accessToken: string;
  private refreshToken?: string;
  private readonly baseUrl = "https://www.googleapis.com/drive/v3";

  constructor(accessToken: string, refreshToken?: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  static getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: GOOGLE_DRIVE_OAUTH_CONFIG.clientId,
      redirect_uri: GOOGLE_DRIVE_OAUTH_CONFIG.redirectUri,
      response_type: "code",
      scope: GOOGLE_DRIVE_OAUTH_CONFIG.scopes.join(" "),
      access_type: "offline",
      prompt: "consent",
      ...(state ? { state } : {}),
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  static async exchangeCode(
    code: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_DRIVE_OAUTH_CONFIG.clientId,
        client_secret: GOOGLE_DRIVE_OAUTH_CONFIG.clientSecret,
        redirect_uri: GOOGLE_DRIVE_OAUTH_CONFIG.redirectUri,
        grant_type: "authorization_code",
      }).toString(),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Google Drive token exchange failed", { status: response.status, body: errorBody });
      throw new ProviderError("Google Drive", "Failed to exchange authorization code");
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
    };
  }

  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new ProviderError("Google Drive", "No refresh token available");
    }

    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        refresh_token: this.refreshToken,
        client_id: GOOGLE_DRIVE_OAUTH_CONFIG.clientId,
        client_secret: GOOGLE_DRIVE_OAUTH_CONFIG.clientSecret,
        grant_type: "refresh_token",
      }).toString(),
    });

    if (!response.ok) {
      throw new ProviderError("Google Drive", "Failed to refresh access token");
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    return data.access_token;
  }

  async listFiles(options?: ListFilesOptions): Promise<GoogleDriveFileList> {
    const params = new URLSearchParams();
    params.set("pageSize", String(options?.pageSize ?? 100));
    if (options?.pageToken) params.set("pageToken", options.pageToken);
    if (options?.orderBy) params.set("orderBy", options.orderBy);
    params.set(
      "fields",
      options?.fields ??
        "files(id,name,mimeType,parents,createdTime,modifiedTime,size,webViewLink,webContentLink,shared,trashed),nextPageToken",
    );

    const queryParts: string[] = ["trashed = false"];
    if (options?.folderId) {
      queryParts.push(`'${options.folderId}' in parents`);
    }
    if (options?.query) {
      queryParts.push(options.query);
    }
    params.set("q", queryParts.join(" and "));

    return this.request<GoogleDriveFileList>(`/files?${params.toString()}`);
  }

  async getFile(fileId: string): Promise<GoogleDriveFile> {
    const fields = "id,name,mimeType,parents,createdTime,modifiedTime,size,webViewLink,webContentLink,shared,trashed";
    return this.request<GoogleDriveFile>(`/files/${encodeURIComponent(fileId)}?fields=${fields}`);
  }

  async downloadFile(fileId: string, mimeType?: string): Promise<ArrayBuffer> {
    const exportMime = mimeType ? GOOGLE_EXPORT_MIME_TYPES[mimeType] : undefined;

    let path: string;
    if (exportMime) {
      path = `/files/${encodeURIComponent(fileId)}/export?mimeType=${encodeURIComponent(exportMime)}`;
    } else {
      path = `/files/${encodeURIComponent(fileId)}?alt=media`;
    }

    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });

    if (!response.ok) {
      throw new ProviderError("Google Drive", `Download failed with status ${response.status}`);
    }

    return response.arrayBuffer();
  }

  async searchFiles(query: string, maxResults?: number): Promise<GoogleDriveFile[]> {
    const escapedQuery = query.replace(/'/g, "\\'");
    const result = await this.listFiles({
      pageSize: maxResults ?? 20,
      query: `(name contains '${escapedQuery}' or fullText contains '${escapedQuery}')`,
    });
    return result.files;
  }

  getAccessToken(): string {
    return this.accessToken;
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${path}`;

    const doFetch = (token: string) =>
      fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...options?.headers,
        },
      });

    let response = await doFetch(this.accessToken);

    if (response.status === 401 && this.refreshToken) {
      log.info("Google Drive access token expired, refreshing");
      await this.refreshAccessToken();
      response = await doFetch(this.accessToken);
    }

    if (!response.ok) {
      const errorBody = await response.text();
      log.error("Google Drive API request failed", { status: response.status, body: errorBody });
      throw new ProviderError("Google Drive", `API request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
  }
}
