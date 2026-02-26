import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/emails
 * List emails with pagination and filtering.
 *
 * TODO:
 * - Authenticate request (verify session)
 * - Parse query params: page, limit, accountId, folder, search
 * - Fetch emails from database with filters
 * - Return paginated email list with metadata
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
