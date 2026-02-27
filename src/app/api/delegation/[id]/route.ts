/**
 * GET /api/delegation/[id]    — Get delegation detail
 * PATCH /api/delegation/[id]  — Update delegation
 * DELETE /api/delegation/[id] — Cancel delegation
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AuthError, NotFoundError, formatErrorResponse } from "@/lib/utils/errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");
    const { id } = await params;

    const delegation = await prisma.delegation.findFirst({
      where: { id, userId: session.userId },
      include: {
        directReport: {
          select: { id: true, name: true, email: true, role: true },
        },
        thread: {
          select: { id: true, subject: true },
        },
      },
    });

    if (!delegation) throw new NotFoundError("Delegation not found");
    return NextResponse.json(delegation);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");
    const { id } = await params;

    const existing = await prisma.delegation.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) throw new NotFoundError("Delegation not found");

    const body = await request.json();
    const { draftSubject, draftMessage, status } = body as {
      draftSubject?: string;
      draftMessage?: string;
      status?: string;
    };

    const updated = await prisma.delegation.update({
      where: { id },
      data: {
        ...(draftSubject !== undefined ? { draftSubject } : {}),
        ...(draftMessage !== undefined ? { draftMessage } : {}),
        ...(status === "completed" ? { status: "completed", completedAt: new Date() } : {}),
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

    return NextResponse.json(updated);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");
    const { id } = await params;

    const existing = await prisma.delegation.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) throw new NotFoundError("Delegation not found");

    await prisma.delegation.update({
      where: { id },
      data: { status: "cancelled" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
