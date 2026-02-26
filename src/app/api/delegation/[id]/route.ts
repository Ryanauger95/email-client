import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/delegation/[id]
 * Get delegation detail.
 *
 * TODO:
 * - Authenticate request
 * - Fetch delegation by ID
 * - Verify user is delegator or delegate
 * - Return delegation with thread and delegate details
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
 * PATCH /api/delegation/[id]
 * Update a delegation (change instructions, deadline, status).
 *
 * TODO:
 * - Authenticate request
 * - Validate update payload
 * - Verify user is the delegator
 * - Update delegation record
 * - Return updated delegation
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

/**
 * DELETE /api/delegation/[id]
 * Cancel a delegation.
 *
 * TODO:
 * - Authenticate request
 * - Verify user is the delegator
 * - Mark delegation as cancelled
 * - Optionally notify the delegate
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
