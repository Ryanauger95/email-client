import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/accounts
 * List all connected email accounts for the current user.
 *
 * TODO:
 * - Authenticate request
 * - Fetch email accounts from database
 * - Return accounts with metadata (provider, email address, sync status, last synced)
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
