import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/accounts/[id]
 * Get detail for a connected email account.
 *
 * TODO:
 * - Authenticate request
 * - Fetch account by ID
 * - Verify user owns the account
 * - Return account details (provider, email, sync status, last synced, folder list)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}

/**
 * DELETE /api/accounts/[id]
 * Disconnect an email account.
 *
 * TODO:
 * - Authenticate request
 * - Verify user owns the account
 * - Revoke OAuth tokens with provider
 * - Delete account record and associated data
 * - Return success
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
