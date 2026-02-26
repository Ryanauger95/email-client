import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/direct-reports
 * List all direct reports for the current user.
 *
 * TODO:
 * - Authenticate request
 * - Fetch direct reports from database
 * - Return list with name, email, role, and delegation stats
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}

/**
 * POST /api/direct-reports
 * Add a new direct report.
 *
 * TODO:
 * - Authenticate request
 * - Validate input (name, email, role, skills/expertise)
 * - Create direct report record in database
 * - Return created direct report
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
