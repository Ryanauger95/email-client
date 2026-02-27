/**
 * POST /api/files/connect
 * Initiate file storage connection via OAuth.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getFileProviderAuthUrl } from "@/lib/files/common/provider-factory";
import { FileProvider } from "@/lib/files/common/types";
import { AuthError, ValidationError, formatErrorResponse } from "@/lib/utils/errors";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const { provider } = body as { provider?: string };

    if (!provider) throw new ValidationError("provider is required");

    let fileProvider: FileProvider;
    if (provider === "google_drive" || provider === "google-drive") {
      fileProvider = FileProvider.GOOGLE_DRIVE;
    } else if (provider === "onedrive") {
      fileProvider = FileProvider.ONEDRIVE;
    } else {
      throw new ValidationError(`Unsupported provider: ${provider}`);
    }

    const state = Buffer.from(JSON.stringify({ userId: session.userId, provider: fileProvider })).toString("base64");
    const authUrl = getFileProviderAuthUrl(fileProvider, state);

    return NextResponse.json({ authUrl });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
