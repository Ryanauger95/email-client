/**
 * Google Drive File Indexer
 *
 * Crawls a user's Google Drive to build a searchable index of file metadata.
 */

import type { GoogleDriveFile } from "./types";
import { GOOGLE_DRIVE_MIME_TYPES } from "./types";
import { GoogleDriveClient } from "./client";
import { prisma } from "@/lib/db";
import { log } from "@/lib/utils/logger";

export interface IndexResult {
  connectionId: string;
  filesIndexed: number;
  foldersTraversed: number;
  errors: Array<{ fileId: string; error: string }>;
  indexedAt: Date;
}

interface FileConnectionRecord {
  id: string;
  userId: string;
  accessToken: string;
  refreshToken: string;
  rootFolderId?: string | null;
}

export async function indexGoogleDrive(connection: FileConnectionRecord): Promise<IndexResult> {
  const client = new GoogleDriveClient(connection.accessToken, connection.refreshToken);
  const result: IndexResult = {
    connectionId: connection.id,
    filesIndexed: 0,
    foldersTraversed: 0,
    errors: [],
    indexedAt: new Date(),
  };

  try {
    await crawlFolderInternal(client, connection.rootFolderId ?? "root", "/", connection.id, result);
  } catch (error) {
    log.error("Google Drive indexing failed", {
      connectionId: connection.id,
      error: error instanceof Error ? error.message : String(error),
    });
  }

  log.info("Google Drive indexing complete", {
    connectionId: connection.id,
    filesIndexed: result.filesIndexed,
    foldersTraversed: result.foldersTraversed,
  });

  return result;
}

async function crawlFolderInternal(
  client: GoogleDriveClient,
  folderId: string,
  currentPath: string,
  connectionId: string,
  result: IndexResult,
): Promise<void> {
  result.foldersTraversed++;
  let pageToken: string | undefined;

  do {
    const listing = await client.listFiles({ folderId, pageSize: 100, pageToken });

    for (const file of listing.files) {
      try {
        const isFolder = file.mimeType === GOOGLE_DRIVE_MIME_TYPES.FOLDER;
        const filePath = `${currentPath}${file.name}${isFolder ? "/" : ""}`;

        await prisma.fileManifest.upsert({
          where: { connectionId_providerFileId: { connectionId, providerFileId: file.id } },
          update: {
            name: file.name,
            path: filePath,
            mimeType: file.mimeType,
            size: file.size ? parseInt(file.size, 10) : 0,
            isFolder,
            lastModified: new Date(file.modifiedTime),
            webViewLink: file.webViewLink ?? null,
          },
          create: {
            connectionId,
            providerFileId: file.id,
            name: file.name,
            path: filePath,
            mimeType: file.mimeType,
            size: file.size ? parseInt(file.size, 10) : 0,
            isFolder,
            parentFolderId: folderId === "root" ? null : folderId,
            lastModified: new Date(file.modifiedTime),
            webViewLink: file.webViewLink ?? null,
          },
        });

        if (isFolder) {
          await crawlFolderInternal(client, file.id, filePath, connectionId, result);
        } else {
          result.filesIndexed++;
        }
      } catch (error) {
        result.errors.push({ fileId: file.id, error: error instanceof Error ? error.message : String(error) });
      }
    }

    pageToken = listing.nextPageToken;
  } while (pageToken);
}

export async function crawlFolder(
  folderId: string,
  currentPath: string,
  connectionId: string,
): Promise<GoogleDriveFile[]> {
  void folderId;
  void currentPath;
  void connectionId;
  return [];
}
