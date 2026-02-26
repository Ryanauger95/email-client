/**
 * Google Drive Specific Types
 *
 * Type definitions that closely mirror the Google Drive API v3
 * response shapes. These are used internally by the Google Drive
 * client and indexer; they get normalized into common file types
 * before reaching the rest of the application.
 */

/** A Google Drive file/folder resource */
export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  description?: string;
  parents?: string[];
  createdTime: string;
  modifiedTime: string;
  size?: string;
  webViewLink?: string;
  webContentLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
  owners?: Array<{
    displayName: string;
    emailAddress: string;
  }>;
  shared: boolean;
  trashed: boolean;
}

/** Response from the Google Drive files.list endpoint */
export interface GoogleDriveFileList {
  files: GoogleDriveFile[];
  nextPageToken?: string;
  incompleteSearch?: boolean;
}

/** Known Google Drive MIME types for native formats */
export const GOOGLE_DRIVE_MIME_TYPES = {
  FOLDER: "application/vnd.google-apps.folder",
  DOCUMENT: "application/vnd.google-apps.document",
  SPREADSHEET: "application/vnd.google-apps.spreadsheet",
  PRESENTATION: "application/vnd.google-apps.presentation",
  FORM: "application/vnd.google-apps.form",
  DRAWING: "application/vnd.google-apps.drawing",
} as const;

/** Export MIME type mappings for Google native formats */
export const GOOGLE_EXPORT_MIME_TYPES: Record<string, string> = {
  [GOOGLE_DRIVE_MIME_TYPES.DOCUMENT]: "text/plain",
  [GOOGLE_DRIVE_MIME_TYPES.SPREADSHEET]: "text/csv",
  [GOOGLE_DRIVE_MIME_TYPES.PRESENTATION]: "text/plain",
};
