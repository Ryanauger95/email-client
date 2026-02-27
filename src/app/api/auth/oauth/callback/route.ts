/**
 * GET /api/auth/oauth/callback
 *
 * Handle OAuth callback from Google or Microsoft.
 * Validates the state parameter, exchanges the authorization code for
 * tokens, encrypts them, and upserts the EmailAccount record.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { exchangeCodeForTokens } from "@/lib/email/common/provider-factory";
import { encrypt } from "@/lib/encryption";
import { prisma } from "@/lib/db";
import {
  AuthError,
  ValidationError,
  formatErrorResponse,
} from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";
import { GmailClient } from "@/lib/email/gmail/client";
import { OutlookClient } from "@/lib/email/outlook/client";

/** Decoded state payload from the OAuth redirect */
interface OAuthState {
  userId: string;
  provider: "gmail" | "outlook";
  nonce: string;
}

/**
 * Fetch the email address from the provider using the new access token.
 */
async function getEmailFromProvider(
  provider: string,
  accessToken: string,
): Promise<{ email: string; displayName?: string }> {
  if (provider === "gmail") {
    const client = new GmailClient(accessToken);
    const profile = await client.getProfile();
    return { email: profile.emailAddress };
  }

  if (provider === "outlook") {
    const client = new OutlookClient(accessToken);
    const profile = await client.getProfile();
    return {
      email: profile.mail || profile.userPrincipalName,
      displayName: profile.displayName,
    };
  }

  throw new ValidationError("Unsupported provider");
}

export async function GET(request: NextRequest) {
  try {
    // 1. Extract query parameters
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const stateParam = searchParams.get("state");
    const errorParam = searchParams.get("error");

    // Handle provider-side errors (e.g., user denied consent)
    if (errorParam) {
      const errorDescription =
        searchParams.get("error_description") || errorParam;
      log.warn("OAuth callback received error from provider", {
        error: errorParam,
        description: errorDescription,
      });
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      return NextResponse.redirect(
        `${appUrl}/settings?error=${encodeURIComponent(errorDescription)}`,
      );
    }

    if (!code || !stateParam) {
      throw new ValidationError("Missing code or state parameter");
    }

    // 2. Decode and validate state
    let state: OAuthState;
    try {
      const decoded = Buffer.from(stateParam, "base64url").toString("utf-8");
      state = JSON.parse(decoded) as OAuthState;
    } catch {
      throw new ValidationError("Invalid state parameter");
    }

    if (!state.userId || !state.provider || !state.nonce) {
      throw new ValidationError("Malformed state parameter");
    }

    if (!["gmail", "outlook"].includes(state.provider)) {
      throw new ValidationError(`Unsupported provider: ${state.provider}`);
    }

    // 3. Verify the session matches the state userId
    const session = await getSession();
    if (!session) throw new AuthError();

    if (session.userId !== state.userId) {
      log.warn("OAuth state userId mismatch", {
        sessionUserId: session.userId,
        stateUserId: state.userId,
      });
      throw new AuthError("Session does not match OAuth state");
    }

    // 4. Exchange authorization code for tokens
    log.info("Exchanging OAuth code for tokens", {
      userId: state.userId,
      provider: state.provider,
    });

    const tokens = await exchangeCodeForTokens(state.provider, code);

    // 5. Fetch the email address from the provider
    const { email, displayName } = await getEmailFromProvider(
      state.provider,
      tokens.accessToken,
    );

    log.info("OAuth token exchange successful", {
      userId: state.userId,
      provider: state.provider,
      email,
    });

    // 6. Encrypt tokens before storage
    const encryptedAccessToken = encrypt(tokens.accessToken);
    const encryptedRefreshToken = tokens.refreshToken
      ? encrypt(tokens.refreshToken)
      : null;

    // 7. Calculate token expiry
    const tokenExpiry = new Date(Date.now() + tokens.expiresIn * 1000);

    // 8. Upsert the EmailAccount record
    await prisma.emailAccount.upsert({
      where: {
        userId_email: {
          userId: state.userId,
          email,
        },
      },
      update: {
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiry,
        scopes: tokens.scopes,
        displayName: displayName || undefined,
        isActive: true,
        updatedAt: new Date(),
      },
      create: {
        userId: state.userId,
        provider: state.provider,
        email,
        displayName: displayName || null,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiry,
        scopes: tokens.scopes,
        isActive: true,
      },
    });

    log.info("Email account connected successfully", {
      userId: state.userId,
      provider: state.provider,
      email,
    });

    // 9. Redirect to settings page
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.redirect(`${appUrl}/settings?connected=${state.provider}`);
  } catch (error) {
    log.error("OAuth callback failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });

    // For auth/validation errors, redirect to settings with error message
    if (error instanceof AuthError || error instanceof ValidationError) {
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      return NextResponse.redirect(
        `${appUrl}/settings?error=${encodeURIComponent(
          error instanceof Error ? error.message : "OAuth failed",
        )}`,
      );
    }

    const formatted = formatErrorResponse(error);
    // For provider errors, also redirect with error
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    return NextResponse.redirect(
      `${appUrl}/settings?error=${encodeURIComponent(formatted.error.message)}`,
    );
  }
}
