import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/auth/oauth/gmail
 * Initiate Google OAuth flow for Gmail access.
 *
 * TODO:
 * - Generate state parameter and store in session
 * - Build Google OAuth consent URL with required scopes:
 *   - gmail.readonly, gmail.send, gmail.modify
 * - Redirect user to Google OAuth consent screen
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
