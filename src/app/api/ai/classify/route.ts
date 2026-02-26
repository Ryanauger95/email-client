import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/ai/classify
 * Classify a thread or batch of threads using AI.
 *
 * TODO:
 * - Authenticate request
 * - Accept threadIds (single or array) in request body
 * - Fetch thread content and user's AI profile
 * - Send to configured LLM for classification
 * - Categories: task, fyi, notification, newsletter, spam, personal
 * - Update thread records with classification results
 * - Return classification results
 */
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
