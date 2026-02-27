/**
 * GET /api/files/search
 * Search the file manifest across connected storage providers.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { searchFiles } from "@/lib/files/common/search";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") ?? "";
    const provider = searchParams.get("provider") ?? undefined;
    const mimeType = searchParams.get("mimeType") ?? undefined;
    const maxResults = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : 20;

    if (!query) {
      return NextResponse.json({ results: [] });
    }

    const connections = await prisma.fileConnection.findMany({
      where: { userId: session.userId, isActive: true },
    });

    const decryptedConnections = connections.map((c) => ({
      id: c.id,
      userId: c.userId,
      provider: c.provider,
      accessToken: decrypt(c.accessToken),
      refreshToken: c.refreshToken ? decrypt(c.refreshToken) : "",
    }));

    const results = await searchFiles(
      {
        query,
        maxResults,
        mimeType,
        ...(provider ? { providers: [provider as never] } : {}),
      },
      decryptedConnections,
    );

    return NextResponse.json({ results });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
