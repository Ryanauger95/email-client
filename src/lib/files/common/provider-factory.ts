/**
 * File Provider Factory
 *
 * Returns the correct file storage client instance based on the
 * provider type of a connected file connection.
 */

import { GoogleDriveClient } from "../google-drive/client";
import { OneDriveClient } from "../onedrive/client";
import { FileProvider } from "./types";

/** Shape of a file connection record from the database */
interface FileConnection {
  id: string;
  provider: FileProvider;
  accessToken: string;
  refreshToken: string;
}

/** Union type of all supported file clients */
export type FileClient = GoogleDriveClient | OneDriveClient;

/**
 * Create and return the appropriate file storage client for the given connection.
 *
 * @param connection - The file connection with provider type and credentials
 * @returns An instance of the correct file client
 * @throws Error if the provider type is not supported
 *
 * @example
 * ```ts
 * const connection = await db.fileConnection.findUnique({ where: { id } });
 * const client = getFileProvider(connection);
 * const files = await client.listFiles();
 * ```
 */
export function getFileProvider(connection: FileConnection): FileClient {
  // TODO: Decrypt the stored access/refresh tokens before creating the client
  // TODO: Return the correct client instance based on connection.provider
  //
  // Implementation:
  //   switch (connection.provider) {
  //     case FileProvider.GOOGLE_DRIVE:
  //       return new GoogleDriveClient(connection.accessToken, connection.refreshToken);
  //     case FileProvider.ONEDRIVE:
  //       return new OneDriveClient(connection.accessToken, connection.refreshToken);
  //     default:
  //       throw new ProviderError(`Unsupported file provider: ${connection.provider}`);
  //   }

  void connection;
  throw new Error("Not implemented: getFileProvider");
}

/**
 * Get the OAuth2 authorization URL for a given file storage provider.
 *
 * @param provider - The file provider to get the auth URL for
 * @param state - Optional state parameter for CSRF protection
 * @returns The OAuth2 authorization URL
 */
export function getFileProviderAuthUrl(
  provider: FileProvider,
  state?: string,
): string {
  // TODO: Return the correct auth URL based on provider type

  void provider;
  void state;
  throw new Error("Not implemented: getFileProviderAuthUrl");
}
