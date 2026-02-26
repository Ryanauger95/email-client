/**
 * OneDrive / Microsoft Graph File Types
 *
 * Type definitions that closely mirror the Microsoft Graph API
 * DriveItem response shape. These are used internally by the
 * OneDrive client and indexer; they get normalized into common
 * file types before reaching the rest of the application.
 */

/** A OneDrive item (file or folder) as returned by the Graph API */
export interface OneDriveItem {
  id: string;
  name: string;
  description?: string;
  size: number;
  webUrl: string;
  createdDateTime: string;
  lastModifiedDateTime: string;
  createdBy?: OneDriveIdentitySet;
  lastModifiedBy?: OneDriveIdentitySet;
  parentReference?: {
    driveId: string;
    id: string;
    name?: string;
    path?: string;
  };
  /** Present if the item is a file */
  file?: {
    mimeType: string;
    hashes?: {
      sha1Hash?: string;
      sha256Hash?: string;
    };
  };
  /** Present if the item is a folder */
  folder?: {
    childCount: number;
  };
  /** Download URL (short-lived) */
  "@microsoft.graph.downloadUrl"?: string;
}

/** Identity information for created/modified by fields */
export interface OneDriveIdentitySet {
  user?: {
    id: string;
    displayName: string;
    email?: string;
  };
  application?: {
    id: string;
    displayName: string;
  };
}

/** Response from a OneDrive list children or search endpoint */
export interface OneDriveItemList {
  value: OneDriveItem[];
  "@odata.nextLink"?: string;
  "@odata.count"?: number;
}
