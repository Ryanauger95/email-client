import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/threads/[id]/classify
 * Trigger or re-trigger AI classification for a thread.
 *
 * TODO:
 * - Authenticate request
 * - Fetch thread and its emails
 * - Send thread content to AI classification service
 * - Update thread with new classification (task, fyi, notification, etc.)
 * - Return updated classification result
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
