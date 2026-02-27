import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatErrorResponse, AuthError } from "@/lib/utils/errors";
import type { Prisma } from "@prisma/client";

/**
 * GET /api/threads
 * List email threads with pagination and filtering.
 *
 * Query params:
 *  - page (default 1)
 *  - limit (default 25, max 100)
 *  - accountId - filter by account
 *  - classification - filter by classification category (task, following, summary)
 *  - isStarred - "true" / "false"
 *  - isArchived - "true" / "false" (default false)
 *  - search - full-text search on subject/snippet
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
    const classification = searchParams.get("classification");
    const isStarredParam = searchParams.get("isStarred");
    const isArchivedParam = searchParams.get("isArchived");
    const search = searchParams.get("search");

    // Get user's account IDs to scope the query
    const userAccounts = await prisma.emailAccount.findMany({
      where: { userId: session.userId, isActive: true },
      select: { id: true },
    });

    const userAccountIds = userAccounts.map((a) => a.id);
    if (userAccountIds.length === 0) {
      return NextResponse.json({
        threads: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      });
    }

    // Build the where clause
    const where: Prisma.EmailThreadWhereInput = {
      accountId: accountId
        ? { in: userAccountIds.includes(accountId) ? [accountId] : [] }
        : { in: userAccountIds },
    };

    if (isStarredParam !== null) {
      where.isStarred = isStarredParam === "true";
    }

    if (isArchivedParam !== null) {
      where.isArchived = isArchivedParam === "true";
    } else {
      // Default: show non-archived threads
      where.isArchived = false;
    }

    if (classification) {
      where.classification = {
        category: classification,
      };
    }

    if (search) {
      where.OR = [
        { subject: { contains: search, mode: "insensitive" } },
        { snippet: { contains: search, mode: "insensitive" } },
      ];
    }

    // Run count and data queries in parallel
    const [total, threads] = await Promise.all([
      prisma.emailThread.count({ where }),
      prisma.emailThread.findMany({
        where,
        include: {
          classification: {
            select: {
              category: true,
              confidence: true,
              suggestedAction: true,
            },
          },
          emails: {
            orderBy: { receivedAt: "desc" },
            take: 1,
            select: {
              id: true,
              from: true,
              fromEmail: true,
              fromName: true,
              snippet: true,
              receivedAt: true,
            },
          },
        },
        orderBy: { lastMessageAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    // Transform threads to include latest email info at top level
    const transformedThreads = threads.map((thread) => {
      const latestEmail = thread.emails[0] || null;
      return {
        id: thread.id,
        accountId: thread.accountId,
        subject: thread.subject,
        snippet: thread.snippet,
        participants: thread.participants,
        messageCount: thread.messageCount,
        isRead: thread.isRead,
        isStarred: thread.isStarred,
        isArchived: thread.isArchived,
        labels: thread.labels,
        lastMessageAt: thread.lastMessageAt,
        classification: thread.classification,
        latestEmail: latestEmail
          ? {
              id: latestEmail.id,
              from: latestEmail.from,
              fromEmail: latestEmail.fromEmail,
              fromName: latestEmail.fromName,
              snippet: latestEmail.snippet,
              receivedAt: latestEmail.receivedAt,
            }
          : null,
      };
    });

    return NextResponse.json({
      threads: transformedThreads,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, {
      status: formatted.error.statusCode,
    });
  }
}
