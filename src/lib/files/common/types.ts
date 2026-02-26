/**
 * Shared File Types
 *
 * Provider-agnostic file types used throughout the application.
 * All provider-specific file items are normalized into these types
 * before being stored or used by the business logic layer.
 */

/** Supported file storage providers */
export enum FileProvider {
  GOOGLE_DRIVE = "google_drive",
  ONEDRIVE = "onedrive",
}

/** A normalized file representation, provider-agnostic */
export interface NormalizedFile {
  /** Internal ID in our database */
  id: string;
  /** Provider-specific file/item ID */
  providerFileId: string;
  /** Which provider this came from */
  provider: FileProvider;
  /** The file connection this belongs to */
  connectionId: string;
  /** File name */
  name: string;
  /** Full path in the file hierarchy (e.g., "/Documents/Projects/spec.docx") */
  path: string;
  /** MIME type of the file */
  mimeType: string;
  /** File size in bytes */
  size: number;
  /** When the file was last modified */
  lastModifiedAt: Date;
  /** Web URL to view the file in the browser */
  webUrl?: string;
  /** Owner/creator name */
  owner?: string;
  /** Whether this is a folder */
  isFolder: boolean;
}

/** A file search result with relevance scoring */
export interface FileSearchResult {
  /** The matched file */
  file: NormalizedFile;
  /** Relevance score (0.0 to 1.0) */
  relevance: number;
  /** Text snippet showing the match context (if available) */
  snippet?: string;
}

/** Parameters for a file search query */
export interface FileSearchParams {
  /** The search query string */
  query: string;
  /** Which providers to search (default: all connected) */
  providers?: FileProvider[];
  /** Maximum results to return */
  maxResults?: number;
  /** Filter by MIME type */
  mimeType?: string;
  /** Filter by folder path prefix */
  pathPrefix?: string;
}
