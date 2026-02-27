/**
 * GET /api/auth/oauth/outlook
 *
 * Initiate Microsoft OAuth flow for Outlook access.
 * Generates a cryptographically random state parameter containing
 * the user ID and provider, then redirects to Microsoft's consent screen.
 */

import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSession } from "@/lib/auth/session";
import { OutlookClient } from "@/lib/email/outlook/client";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    // Build state as base64url-encoded JSON with userId, provider, and a random nonce
    const statePayload = {
      userId: session.userId,
      provider: "outlook",
      nonce: crypto.randomBytes(16).toString("hex"),
    };
    const state = Buffer.from(JSON.stringify(statePayload)).toString("base64url");

    const authUrl = OutlookClient.getAuthUrl(state);

    log.info("Initiating Outlook OAuth flow", { userId: session.userId });

    return NextResponse.redirect(authUrl);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
