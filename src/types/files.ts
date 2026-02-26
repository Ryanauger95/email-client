/**
 * File-integration TypeScript types
 *
 * Types for file provider connections, manifests,
 * and search results used for AI context enrichment.
 */

// TODO: Add support for Dropbox, Box, etc.

/**
 * Supported file storage providers.
 */
export type FileProvider = "google-drive" | "onedrive";

/**
 * A connected file storage account.
 */
export interface FileConnection {
  id: string;
  userId: string;
  provider: FileProvider;
  email: string;
  displayName: string | null;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: Date;
  rootFolderId: string | null;
  lastIndexedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * An indexed file manifest entry. Represents a file's metadata
 * stored locally for fast searching and AI context retrieval.
 */
export interface FileManifest {
  id: string;
  connectionId: string;
  externalId: string;
  name: string;
  mimeType: string;
  path: string;
  size: number;
  /** Extracted text content (or summary) for AI context */
  textContent: string | null;
  lastModifiedAt: Date;
  indexedAt: Date;
}

/**
 * A search result from the file index.
 */
export interface FileSearchResult {
  file: FileManifest;
  /** Relevance score (0-1) */
  relevanceScore: number;
  /** Snippet of matching text content */
  matchSnippet: string | null;
}
