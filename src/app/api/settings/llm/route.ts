/**
 * GET /api/settings/llm — Read user's LLM configurations
 * PUT /api/settings/llm — Create or update an LLM configuration
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { validate, llmConfigSchema } from "@/lib/utils/validation";
import { encrypt } from "@/lib/encryption";
import { AuthError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

function maskApiKey(key: string): string {
  if (key.length <= 8) return "••••••••";
  return key.slice(0, 4) + "••••" + key.slice(-4);
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError();

    const configs = await prisma.llmConfiguration.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      configs: configs.map((c) => ({
        id: c.id,
        provider: c.provider,
        model: c.model,
        isDefault: c.isDefault,
        isActive: c.isActive,
        lastUsedAt: c.lastUsedAt,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
    });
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
    const data = validate(llmConfigSchema, body);

    const encryptedKey = encrypt(data.apiKey);

    // If this is being set as default, unset any existing defaults
    if (data.isDefault) {
      await prisma.llmConfiguration.updateMany({
        where: { userId: session.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Upsert: one config per user per provider
    const config = await prisma.llmConfiguration.upsert({
      where: {
        userId_provider: {
          userId: session.userId,
          provider: data.provider,
        },
      },
      update: {
        apiKey: encryptedKey,
        model: data.model,
        isDefault: data.isDefault,
        isActive: true,
      },
      create: {
        userId: session.userId,
        provider: data.provider,
        apiKey: encryptedKey,
        model: data.model,
        isDefault: data.isDefault,
        isActive: true,
      },
    });

    log.info("LLM configuration updated", {
      userId: session.userId,
      provider: data.provider,
    });

    return NextResponse.json({
      config: {
        id: config.id,
        provider: config.provider,
        model: config.model,
        apiKeyPreview: maskApiKey(data.apiKey),
        isDefault: config.isDefault,
        isActive: config.isActive,
        createdAt: config.createdAt,
        updatedAt: config.updatedAt,
      },
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
