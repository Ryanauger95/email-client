import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/sync/trigger
 * Manually trigger email sync for a connected account.
 *
 * TODO:
 * - Authenticate request
 * - Accept accountId in request body
 * - Verify user owns the account
 * - Queue sync job (fetch new emails from provider via API)
 * - Return acknowledgment (sync started, estimated time)
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
