import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/auth/oauth/outlook
 * Initiate Microsoft OAuth flow for Outlook access.
 *
 * TODO:
 * - Generate state parameter and store in session
 * - Build Microsoft OAuth consent URL with required scopes:
 *   - Mail.Read, Mail.Send, Mail.ReadWrite
 * - Redirect user to Microsoft OAuth consent screen
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
