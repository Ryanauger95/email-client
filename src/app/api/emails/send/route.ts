import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/emails/send
 * Send an email from the user's connected account.
 *
 * TODO:
 * - Authenticate request
 * - Validate input (to, cc, bcc, subject, body, accountId)
 * - Look up user's account and retrieve OAuth tokens
 * - Send email via provider's API (Gmail API / Microsoft Graph)
 * - Store sent email in database
 * - Return sent email metadata
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
