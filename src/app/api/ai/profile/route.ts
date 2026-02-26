import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/ai/profile
 * Get the user's AI profile (writing style, preferences, learned patterns).
 *
 * TODO:
 * - Authenticate request
 * - Fetch user's AI profile from database
 * - Return profile data (tone, formality, common phrases, etc.)
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}

/**
 * POST /api/ai/profile
 * Trigger a rebuild of the user's AI profile.
 *
 * TODO:
 * - Authenticate request
 * - Queue background job to analyze user's sent emails
 * - Build/update writing style profile from email corpus
 * - Return acknowledgment (profile rebuild started)
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
