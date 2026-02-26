import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/emails/[id]
 * Get a single email by ID.
 *
 * TODO:
 * - Authenticate request
 * - Fetch email by ID from database
 * - Verify user owns the email's account
 * - Return full email data (headers, body, attachments metadata)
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
 * PATCH /api/emails/[id]
 * Update email properties (mark read/unread, flag, etc.).
 *
 * TODO:
 * - Authenticate request
 * - Validate update payload (isRead, isFlagged, etc.)
 * - Update email record in database
 * - Sync change back to email provider via API
 * - Return updated email
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
