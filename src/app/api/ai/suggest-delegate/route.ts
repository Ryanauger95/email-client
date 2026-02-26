import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/ai/suggest-delegate
 * Get an AI suggestion for who to delegate a thread to.
 *
 * TODO:
 * - Authenticate request
 * - Accept threadId in request body
 * - Fetch thread content and user's direct reports list
 * - Send to configured LLM to analyze thread and suggest best delegate
 * - Return suggestion with reasoning (delegateId, confidence, rationale)
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
