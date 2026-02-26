import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/ai/draft
 * Generate an AI draft reply for a thread.
 *
 * TODO:
 * - Authenticate request
 * - Accept threadId and optional instructions in request body
 * - Fetch thread content and user's AI profile (writing style, tone)
 * - Send to configured LLM to generate draft reply
 * - Return generated draft text
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
