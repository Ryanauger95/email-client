/**
 * POST /api/ai/draft/refine
 * Refine an existing AI draft based on user feedback.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { refineDraft } from "@/lib/ai/drafting/drafter";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const { originalDraft, feedback, sectionsToChange } = body as {
      originalDraft?: string;
      feedback?: string;
      sectionsToChange?: Array<{ original: string; instruction: string }>;
    };

    if (!originalDraft || !feedback) {
      return NextResponse.json(
        {
          error: {
            message: "originalDraft and feedback are required",
            code: "VALIDATION_ERROR",
            statusCode: 400,
          },
        },
        { status: 400 },
      );
    }

    const provider = await getDefaultProvider(session.userId);

    const result = await refineDraft(
      { originalDraft, feedback, sectionsToChange },
      provider,
    );

    log.info("Draft API: draft refined", {
      userId: session.userId,
      tokensUsed: result.tokensUsed,
    });

    return NextResponse.json(result);
  } catch (error) {
    log.error("Draft refine API error", {
      error: error instanceof Error ? error.message : String(error),
    });
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
