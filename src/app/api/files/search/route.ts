import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/files/search
 * Search the file manifest across connected storage providers.
 *
 * TODO:
 * - Authenticate request
 * - Parse query params: q (search query), provider, fileType
 * - Search file manifest index for matching files
 * - Return matching files with metadata (name, path, provider, lastModified)
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
