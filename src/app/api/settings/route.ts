/**
 * GET /api/settings — Read user settings
 * PUT /api/settings — Update user settings
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { validate, settingsSchema } from "@/lib/utils/validation";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const settings = await prisma.userSettings.findUnique({
      where: { userId: session.userId },
    });

    if (!settings) {
      // Create default settings if they don't exist
      const created = await prisma.userSettings.create({
        data: {
          userId: session.userId,
          theme: "dark",
          timezone: "UTC",
        },
      });
      return NextResponse.json({ settings: created });
    }

    return NextResponse.json({ settings });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const body = await request.json();
    const data = validate(settingsSchema, body);

    // Build the update payload, only including provided fields
    const updateData: Record<string, unknown> = {};
    if (data.theme !== undefined) updateData.theme = data.theme;
    if (data.timezone !== undefined) updateData.timezone = data.timezone;
    if (data.defaultAccountId !== undefined)
      updateData.defaultAccountId = data.defaultAccountId;
    if (data.syncInterval !== undefined)
      updateData.syncInterval = data.syncInterval;

    // Also update user name if provided
    if (data.name !== undefined) {
      await prisma.user.update({
        where: { id: session.userId },
        data: { name: data.name },
      });
    }

    const settings = await prisma.userSettings.upsert({
      where: { userId: session.userId },
      update: updateData,
      create: {
        userId: session.userId,
        theme: (updateData.theme as string) ?? "dark",
        timezone: (updateData.timezone as string) ?? "UTC",
      },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
