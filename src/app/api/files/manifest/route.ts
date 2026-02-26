import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/files/manifest
 * Browse the file manifest as a folder tree.
 *
 * TODO:
 * - Authenticate request
 * - Parse query params: path (folder path), provider
 * - Fetch folder contents from manifest
 * - Return folder tree structure with files and subfolders
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
