/**
 * POST /api/emails/send
 * Send an email from the user's connected account.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { decrypt, encrypt } from "@/lib/encryption";
import { sendGmailMessage } from "@/lib/email/gmail/send";
import { sendOutlookMessage } from "@/lib/email/outlook/send";
import { AuthError, NotFoundError, ValidationError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const {
      accountId,
      to,
      cc,
      bcc,
      subject,
      bodyHtml,
      bodyText,
      replyToThreadId,
      replyToMessageId,
    } = body as {
      accountId?: string;
      to?: string[];
      cc?: string[];
      bcc?: string[];
      subject?: string;
      bodyHtml?: string;
      bodyText?: string;
      replyToThreadId?: string;
      replyToMessageId?: string;
    };

    // Validate required fields
    if (!accountId) throw new ValidationError("accountId is required");
    if (!to || to.length === 0) throw new ValidationError("At least one recipient is required");
    if (!subject) throw new ValidationError("Subject is required");
    if (!bodyHtml && !bodyText) throw new ValidationError("Email body is required");

    // Fetch the account and verify ownership
    const account = await prisma.emailAccount.findFirst({
      where: { id: accountId, userId: session.userId, isActive: true },
    });
    if (!account) throw new NotFoundError("Email account not found");

    // Decrypt tokens
    const accessToken = decrypt(account.accessToken);
    const refreshToken = account.refreshToken ? decrypt(account.refreshToken) : "";

    // Determine reply context
    let providerThreadId: string | undefined;
    let inReplyToHeader: string | undefined;
    let replyToProviderMessageId: string | undefined;

    if (replyToThreadId) {
      const thread = await prisma.emailThread.findFirst({
        where: { id: replyToThreadId, accountId: account.id },
        select: { providerThreadId: true },
      });
      if (thread) providerThreadId = thread.providerThreadId;
    }

    if (replyToMessageId) {
      const replyMsg = await prisma.email.findFirst({
        where: { id: replyToMessageId, accountId: account.id },
        select: { providerMessageId: true, headers: true },
      });
      if (replyMsg) {
        replyToProviderMessageId = replyMsg.providerMessageId;
        // Extract Message-ID header for In-Reply-To
        const headers = replyMsg.headers as Record<string, string> | null;
        if (headers?.["Message-ID"]) {
          inReplyToHeader = headers["Message-ID"];
        } else if (headers?.["message-id"]) {
          inReplyToHeader = headers["message-id"];
        }
      }
    }

    const emailBody = bodyHtml ?? bodyText ?? "";
    const contentType = bodyHtml ? ("html" as const) : ("text" as const);

    // Send via the appropriate provider
    if (account.provider === "gmail") {
      const result = await sendGmailMessage(
        { accessToken, refreshToken, emailAddress: account.email },
        {
          to,
          cc,
          bcc,
          subject,
          body: emailBody,
          contentType,
          threadId: providerThreadId,
          inReplyTo: inReplyToHeader,
        },
      );

      // Store sent email in database
      const threadForEmail = replyToThreadId
        ? await prisma.emailThread.findUnique({ where: { id: replyToThreadId } })
        : null;

      if (threadForEmail) {
        await prisma.email.create({
          data: {
            threadId: threadForEmail.id,
            accountId: account.id,
            providerMessageId: result.id,
            from: account.email,
            fromEmail: account.email,
            to,
            cc: cc ?? [],
            bcc: bcc ?? [],
            subject,
            bodyText: bodyText ?? null,
            bodyHtml: bodyHtml ?? null,
            isRead: true,
            isInbound: false,
            receivedAt: new Date(),
          },
        });

        // Update thread metadata
        await prisma.emailThread.update({
          where: { id: threadForEmail.id },
          data: {
            messageCount: { increment: 1 },
            lastMessageAt: new Date(),
          },
        });
      }

      log.info("Email sent via Gmail", { userId: session.userId, messageId: result.id });
      return NextResponse.json({ success: true, messageId: result.id });
    }

    if (account.provider === "outlook") {
      await sendOutlookMessage(
        { accessToken, refreshToken, emailAddress: account.email },
        {
          to,
          cc,
          bcc,
          subject,
          body: emailBody,
          contentType,
          replyToMessageId: replyToProviderMessageId,
        },
      );

      // Store sent email in database for replies
      if (replyToThreadId) {
        const threadForEmail = await prisma.emailThread.findUnique({
          where: { id: replyToThreadId },
        });

        if (threadForEmail) {
          await prisma.email.create({
            data: {
              threadId: threadForEmail.id,
              accountId: account.id,
              providerMessageId: `sent-${Date.now()}`,
              from: account.email,
              fromEmail: account.email,
              to,
              cc: cc ?? [],
              bcc: bcc ?? [],
              subject,
              bodyText: bodyText ?? null,
              bodyHtml: bodyHtml ?? null,
              isRead: true,
              isInbound: false,
              receivedAt: new Date(),
            },
          });

          await prisma.emailThread.update({
            where: { id: threadForEmail.id },
            data: {
              messageCount: { increment: 1 },
              lastMessageAt: new Date(),
            },
          });
        }
      }

      log.info("Email sent via Outlook", { userId: session.userId });
      return NextResponse.json({ success: true });
    }

    throw new ValidationError(`Unsupported provider: ${account.provider}`);
  } catch (error) {
    log.error("Send email error", {
      error: error instanceof Error ? error.message : String(error),
    });
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
