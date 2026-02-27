import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatErrorResponse, AuthError } from "@/lib/utils/errors";
import type { Prisma } from "@prisma/client";

/**
 * GET /api/emails
 * List emails with pagination and filtering.
 *
 * Query params:
 *  - page (default 1)
 *  - limit (default 25, max 100)
 *  - accountId - filter by account
 *  - threadId - filter by thread
 *  - search - full-text search on subject/snippet/from
 *  - isRead - "true" / "false"
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      throw new AuthError();
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "25", 10))
    );
    const accountId = searchParams.get("accountId");
    const threadId = searchParams.get("threadId");
    const search = searchParams.get("search");
    const isReadParam = searchParams.get("isRead");

    // Get user's account IDs to scope the query
    const userAccounts = await prisma.emailAccount.findMany({
      where: { userId: session.userId, isActive: true },
      select: { id: true },
    });

    const userAccountIds = userAccounts.map((a) => a.id);
    if (userAccountIds.length === 0) {
      return NextResponse.json({
        emails: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      });
    }

    // Build the where clause
    const where: Prisma.EmailWhereInput = {
      accountId: accountId
        ? { in: userAccountIds.includes(accountId) ? [accountId] : [] }
        : { in: userAccountIds },
    };

    if (threadId) {
      where.threadId = threadId;
    }

    if (isReadParam !== null) {
      where.isRead = isReadParam === "true";
    }

    if (search) {
      where.OR = [
        { subject: { contains: search, mode: "insensitive" } },
        { snippet: { contains: search, mode: "insensitive" } },
        { from: { contains: search, mode: "insensitive" } },
        { fromEmail: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, emails] = await Promise.all([
      prisma.email.count({ where }),
      prisma.email.findMany({
        where,
        include: {
          attachments: {
            select: {
              id: true,
              filename: true,
              mimeType: true,
              size: true,
              isInline: true,
            },
          },
        },
        orderBy: { receivedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      emails,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
