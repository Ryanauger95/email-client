import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/settings/llm
 * Get the user's LLM configuration.
 *
 * TODO:
 * - Authenticate request
 * - Fetch LLM config from database
 * - Return config (provider, model, API key masked, temperature, etc.)
 */
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}

/**
 * PUT /api/settings/llm
 * Update the user's LLM configuration.
 *
 * TODO:
 * - Authenticate request
 * - Validate LLM config payload (provider, model, apiKey)
 * - Encrypt API key before storing
 * - Update LLM config in database
 * - Return updated config (with API key masked)
 */
export async function PUT(request: NextRequest) {
  return NextResponse.json(
    { message: "Not implemented" },
    { status: 501 }
  );
}
