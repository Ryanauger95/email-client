import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/delegation
 * List all delegations for the current user.
 *
 * TODO:
 * - Authenticate request
 * - Fetch delegations from database (both as delegator and delegate)
 * - Include thread summary and delegate info
 * - Return paginated delegation list
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}

/**
 * POST /api/delegation
 * Create a new delegation.
 *
 * TODO:
 * - Authenticate request
 * - Validate input (threadId, delegateId, instructions, deadline)
 * - Verify delegate is in user's direct reports
 * - Create delegation record in database
 * - Return created delegation
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
