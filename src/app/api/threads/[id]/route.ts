import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/threads/[id]
 * Get a thread with all its emails.
 *
 * TODO:
 * - Authenticate request
 * - Fetch thread by ID with all associated emails
 * - Verify user owns the thread's account
 * - Return thread data with emails sorted chronologically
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
 * PATCH /api/threads/[id]
 * Update thread properties (star, archive, mark read).
 *
 * TODO:
 * - Authenticate request
 * - Validate update payload (isStarred, isArchived, isRead)
 * - Update thread record in database
 * - Optionally sync change to email provider
 * - Return updated thread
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
