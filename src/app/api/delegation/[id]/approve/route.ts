import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/delegation/[id]/approve
 * Approve a delegation and send the delegation email.
 *
 * TODO:
 * - Authenticate request
 * - Verify user is the delegator
 * - Update delegation status to "approved"
 * - Compose and send delegation email to the delegate via their email account
 * - Include thread context and instructions in the email
 * - Return updated delegation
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
