/**
 * File Search
 *
 * Searches across file storage providers using the local index.
 */

import type { FileSearchResult, FileSearchParams, NormalizedFile } from "./types";
import { FileProvider } from "./types";
import { prisma } from "@/lib/db";
import { log } from "@/lib/utils/logger";

interface FileConnectionRecord {
  id: string;
  userId: string;
  provider: string;
  accessToken: string;
  refreshToken: string;
}

/**
 * Search for files across connected file storage providers.
 */
export async function searchFiles(
  params: FileSearchParams,
  connections: FileConnectionRecord[],
): Promise<FileSearchResult[]> {
  // Filter connections by provider if specified
  const filteredConnections = params.providers
    ? connections.filter((c) => params.providers!.includes(c.provider as FileProvider))
    : connections;

  if (filteredConnections.length === 0) return [];

  const connectionIds = filteredConnections.map((c) => c.id);
  const results = await searchLocalIndex(params, connectionIds);

  log.info("File search completed", { query: params.query, results: results.length });
  return results.slice(0, params.maxResults ?? 10);
}

/**
 * Search the local file metadata index in the database.
 */
async function searchLocalIndex(
  params: FileSearchParams,
  connectionIds: string[],
): Promise<FileSearchResult[]> {
  const where: Record<string, unknown> = {
    connectionId: { in: connectionIds },
    isFolder: false,
  };

  // Name search with contains (case-insensitive via Prisma)
  if (params.query) {
    where.name = { contains: params.query, mode: "insensitive" };
  }
  if (params.mimeType) {
    where.mimeType = params.mimeType;
  }
  if (params.pathPrefix) {
    where.path = { startsWith: params.pathPrefix };
  }

  const files = await prisma.fileManifest.findMany({
    where,
    include: { connection: { select: { provider: true } } },
    orderBy: { lastModified: "desc" },
    take: params.maxResults ?? 20,
  });

  return files.map((file) => {
    const normalized: NormalizedFile = {
      id: file.id,
      providerFileId: file.providerFileId,
      provider: file.connection.provider as unknown as FileProvider,
      connectionId: file.connectionId,
      name: file.name,
      path: file.path,
      mimeType: file.mimeType ?? "application/octet-stream",
      size: Number(file.size ?? 0),
      lastModifiedAt: file.lastModified ?? new Date(),
      webUrl: file.webViewLink ?? undefined,
      isFolder: file.isFolder,
    };

    // Basic relevance scoring: exact name match = high, contains = medium
    const queryLower = (params.query ?? "").toLowerCase();
    const nameLower = file.name.toLowerCase();
    let relevance = 0.5;
    if (nameLower === queryLower) relevance = 1.0;
    else if (nameLower.startsWith(queryLower)) relevance = 0.8;
    else if (nameLower.includes(queryLower)) relevance = 0.6;

    return { file: normalized, relevance };
  });
}
