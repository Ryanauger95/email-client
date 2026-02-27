/**
 * GET /api/auth/oauth/gmail
 *
 * Initiate Google OAuth flow for Gmail access.
 * Generates a cryptographically random state parameter containing
 * the user ID and provider, then redirects to Google's consent screen.
 */

import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSession } from "@/lib/auth/session";
import { GmailClient } from "@/lib/email/gmail/client";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    // Build state as base64-encoded JSON with userId, provider, and a random nonce
    const statePayload = {
      userId: session.userId,
      provider: "gmail",
      nonce: crypto.randomBytes(16).toString("hex"),
    };
    const state = Buffer.from(JSON.stringify(statePayload)).toString("base64url");

    const authUrl = GmailClient.getAuthUrl(state);

    log.info("Initiating Gmail OAuth flow", { userId: session.userId });

    return NextResponse.redirect(authUrl);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
