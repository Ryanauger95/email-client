import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/files/connect
 * Initiate file storage connection via OAuth.
 *
 * TODO:
 * - Authenticate request
 * - Accept provider type (google_drive, dropbox, onedrive) in body
 * - Generate OAuth state and redirect URL
 * - Return OAuth authorization URL for the file storage provider
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
