import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/threads
 * List email threads with pagination and filtering.
 *
 * TODO:
 * - Authenticate request (verify session)
 * - Parse query params: page, limit, accountId, classification, isStarred, isArchived
 * - Fetch threads from database with filters
 * - Include latest email snippet and participant info
 * - Return paginated thread list with metadata
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
