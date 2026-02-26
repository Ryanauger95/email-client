import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/auth/oauth/callback
 * Handle OAuth callback from Google or Microsoft.
 *
 * TODO:
 * - Extract code and state from query parameters
 * - Validate state parameter against session
 * - Exchange authorization code for access/refresh tokens
 * - Store tokens encrypted in database (linked to user's account)
 * - Create or link email account record
 * - Redirect to dashboard/inbox
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
