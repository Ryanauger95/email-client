/**
 * OneDrive File Indexer
 *
 * Crawls a user's OneDrive to build a searchable index of file metadata.
 */

import type { OneDriveItem } from "./types";
import { OneDriveClient } from "./client";
import { prisma } from "@/lib/db";
import { log } from "@/lib/utils/logger";

export interface IndexResult {
  connectionId: string;
  filesIndexed: number;
  foldersTraversed: number;
  errors: Array<{ itemId: string; error: string }>;
  indexedAt: Date;
}

interface FileConnectionRecord {
  id: string;
  userId: string;
  accessToken: string;
  refreshToken: string;
  rootFolderId?: string | null;
}

export async function indexOneDrive(connection: FileConnectionRecord): Promise<IndexResult> {
  const client = new OneDriveClient(connection.accessToken, connection.refreshToken);
  const result: IndexResult = {
    connectionId: connection.id,
    filesIndexed: 0,
    foldersTraversed: 0,
    errors: [],
    indexedAt: new Date(),
  };

  try {
    await crawlFolderInternal(client, connection.rootFolderId ?? undefined, "/", connection.id, result);
  } catch (error) {
    log.error("OneDrive indexing failed", {
      connectionId: connection.id,
      error: error instanceof Error ? error.message : String(error),
    });
  }

  log.info("OneDrive indexing complete", {
    connectionId: connection.id,
    filesIndexed: result.filesIndexed,
    foldersTraversed: result.foldersTraversed,
  });

  return result;
}

async function crawlFolderInternal(
  client: OneDriveClient,
  folderId: string | undefined,
  currentPath: string,
  connectionId: string,
  result: IndexResult,
): Promise<void> {
  result.foldersTraversed++;

  const listing = await client.listFiles({ folderId, top: 200 });

  for (const item of listing.value) {
    try {
      const isFolder = !!item.folder;
      const filePath = `${currentPath}${item.name}${isFolder ? "/" : ""}`;
      const mimeType = item.file?.mimeType ?? (isFolder ? "folder" : "application/octet-stream");

      await prisma.fileManifest.upsert({
        where: { connectionId_providerFileId: { connectionId, providerFileId: item.id } },
        update: {
          name: item.name,
          path: filePath,
          mimeType,
          size: item.size,
          isFolder,
          lastModified: new Date(item.lastModifiedDateTime),
          webViewLink: item.webUrl ?? null,
        },
        create: {
          connectionId,
          providerFileId: item.id,
          name: item.name,
          path: filePath,
          mimeType,
          size: item.size,
          isFolder,
          parentFolderId: folderId ?? null,
          lastModified: new Date(item.lastModifiedDateTime),
          webViewLink: item.webUrl ?? null,
        },
      });

      if (isFolder) {
        await crawlFolderInternal(client, item.id, filePath, connectionId, result);
      } else {
        result.filesIndexed++;
      }
    } catch (error) {
      result.errors.push({ itemId: item.id, error: error instanceof Error ? error.message : String(error) });
    }
  }
}

export async function crawlFolder(
  folderId: string,
  currentPath: string,
  connectionId: string,
): Promise<OneDriveItem[]> {
  void folderId;
  void currentPath;
  void connectionId;
  return [];
}
