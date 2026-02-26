import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/direct-reports/[id]
 * Get detail for a direct report.
 *
 * TODO:
 * - Authenticate request
 * - Fetch direct report by ID
 * - Verify user owns this direct report record
 * - Return direct report details (name, email, role, skills, delegation history)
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
 * PUT /api/direct-reports/[id]
 * Update a direct report's information.
 *
 * TODO:
 * - Authenticate request
 * - Validate update payload (name, email, role, skills)
 * - Verify user owns this direct report record
 * - Update record in database
 * - Return updated direct report
 */
export async function PUT(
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
 * DELETE /api/direct-reports/[id]
 * Remove a direct report.
 *
 * TODO:
 * - Authenticate request
 * - Verify user owns this direct report record
 * - Check for active delegations (warn or prevent if any)
 * - Delete direct report record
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
