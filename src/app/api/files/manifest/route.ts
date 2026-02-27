/**
 * GET /api/files/manifest
 * Browse the file manifest as a folder tree.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const { searchParams } = new URL(request.url);
    const path = searchParams.get("path") ?? "/";
    const connectionId = searchParams.get("connectionId") ?? undefined;

    // Fetch the user's file connections
    const connections = await prisma.fileConnection.findMany({
      where: {
        userId: session.userId,
        isActive: true,
        ...(connectionId ? { id: connectionId } : {}),
      },
      select: { id: true, provider: true, accountEmail: true },
    });

    const connectionIds = connections.map((c) => c.id);

    if (connectionIds.length === 0) {
      return NextResponse.json({ files: [], folders: [] });
    }

    // Get items at the specified path level
    const items = await prisma.fileManifest.findMany({
      where: {
        connectionId: { in: connectionIds },
        path: { startsWith: path },
      },
      orderBy: [{ isFolder: "desc" }, { name: "asc" }],
      take: 200,
    });

    // Filter to only items directly under the given path (not deeper nested)
    const directChildren = items.filter((item) => {
      const relativePath = item.path.slice(path.length);
      // Direct children have no additional '/' (except trailing for folders)
      const trimmed = relativePath.endsWith("/") ? relativePath.slice(0, -1) : relativePath;
      return trimmed.length > 0 && !trimmed.includes("/");
    });

    const folders = directChildren.filter((i) => i.isFolder).map((f) => ({
      id: f.id,
      name: f.name,
      path: f.path,
      connectionId: f.connectionId,
    }));

    const files = directChildren.filter((i) => !i.isFolder).map((f) => ({
      id: f.id,
      name: f.name,
      path: f.path,
      mimeType: f.mimeType,
      size: f.size,
      lastModified: f.lastModified,
      webViewLink: f.webViewLink,
      connectionId: f.connectionId,
    }));

    return NextResponse.json({ folders, files, connections });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
