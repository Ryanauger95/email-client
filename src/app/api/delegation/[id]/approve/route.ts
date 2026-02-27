/**
 * POST /api/delegation/[id]/approve
 * Approve a delegation and send the delegation email.
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { decrypt } from "@/lib/encryption";
import { sendGmailMessage } from "@/lib/email/gmail/send";
import { sendOutlookMessage } from "@/lib/email/outlook/send";
import { AuthError, NotFoundError, formatErrorResponse } from "@/lib/utils/errors";
import { log } from "@/lib/utils/logger";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");
    const { id } = await params;

    // Fetch delegation with direct report and thread
    const delegation = await prisma.delegation.findFirst({
      where: { id, userId: session.userId },
      include: {
        directReport: true,
        thread: {
          include: {
            account: true,
          },
        },
      },
    });

    if (!delegation) throw new NotFoundError("Delegation not found");

    if (delegation.status !== "pending") {
      return NextResponse.json(
        { error: { message: `Cannot approve delegation with status "${delegation.status}"`, code: "VALIDATION_ERROR", statusCode: 400 } },
        { status: 400 },
      );
    }

    const account = delegation.thread.account;
    const accessToken = decrypt(account.accessToken);
    const refreshToken = account.refreshToken ? decrypt(account.refreshToken) : "";

    // Build the delegation email
    const subject = delegation.draftSubject ?? `Fwd: ${delegation.thread.subject ?? "(no subject)"}`;
    const messageBody = delegation.draftMessage ?? `Hi ${delegation.directReport.name},\n\nCould you please handle the following email thread?\n\nSubject: ${delegation.thread.subject}\n\nThank you.`;
    const bodyHtml = `<div>${messageBody.replace(/\n/g, "<br />")}</div>`;

    let sentMessageId: string | undefined;

    const accountCreds = {
      accessToken,
      refreshToken,
      emailAddress: account.email,
    };

    const messagePayload = {
      to: [delegation.directReport.email],
      subject,
      body: bodyHtml,
      contentType: "html" as const,
    };

    if (account.provider === "gmail") {
      const result = await sendGmailMessage(accountCreds, messagePayload);
      sentMessageId = result.id;
    } else if (account.provider === "outlook") {
      const result = await sendOutlookMessage(accountCreds, messagePayload);
      sentMessageId = result?.id;
    }

    // Update delegation status
    const updated = await prisma.delegation.update({
      where: { id },
      data: {
        status: "sent",
        approvedAt: new Date(),
        sentAt: new Date(),
        sentMessageId: sentMessageId ?? null,
      },
      include: {
        directReport: {
          select: { id: true, name: true, email: true, role: true },
        },
        thread: {
          select: { id: true, subject: true },
        },
      },
    });

    log.info("Delegation approved and sent", {
      delegationId: id,
      directReportEmail: delegation.directReport.email,
    });

    return NextResponse.json(updated);
  } catch (error) {
    log.error("Delegation approve error", {
      error: error instanceof Error ? error.message : String(error),
    });
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
