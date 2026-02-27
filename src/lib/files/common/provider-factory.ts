/**
 * File Provider Factory
 *
 * Returns the correct file storage client instance based on the
 * provider type of a connected file connection.
 */

import { GoogleDriveClient } from "../google-drive/client";
import { OneDriveClient } from "../onedrive/client";
import { FileProvider } from "./types";
import { ProviderError } from "@/lib/utils/errors";

interface FileConnection {
  id: string;
  provider: FileProvider;
  accessToken: string;
  refreshToken: string;
}

export type FileClient = GoogleDriveClient | OneDriveClient;

export function getFileProvider(connection: FileConnection): FileClient {
  switch (connection.provider) {
    case FileProvider.GOOGLE_DRIVE:
      return new GoogleDriveClient(connection.accessToken, connection.refreshToken);
    case FileProvider.ONEDRIVE:
      return new OneDriveClient(connection.accessToken, connection.refreshToken);
    default:
      throw new ProviderError("Files", `Unsupported file provider: ${connection.provider}`);
  }
}

export function getFileProviderAuthUrl(provider: FileProvider, state?: string): string {
  switch (provider) {
    case FileProvider.GOOGLE_DRIVE:
      return GoogleDriveClient.getAuthUrl(state);
    case FileProvider.ONEDRIVE:
      return OneDriveClient.getAuthUrl(state);
    default:
      throw new ProviderError("Files", `Unsupported file provider: ${provider}`);
  }
}
