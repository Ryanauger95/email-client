/**
 * GET /api/direct-reports/[id]    — Get detail
 * PUT /api/direct-reports/[id]    — Update
 * DELETE /api/direct-reports/[id] — Remove
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AuthError, NotFoundError, ValidationError, formatErrorResponse } from "@/lib/utils/errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");
    const { id } = await params;

    const report = await prisma.directReport.findFirst({
      where: { id, userId: session.userId },
      include: {
        delegations: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            status: true,
            createdAt: true,
            thread: { select: { id: true, subject: true } },
          },
        },
      },
    });

    if (!report) throw new NotFoundError("Direct report not found");
    return NextResponse.json(report);
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");
    const { id } = await params;

    const existing = await prisma.directReport.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) throw new NotFoundError("Direct report not found");

    const body = await request.json();
    const { name, email, role, department, description, skills, isActive } = body as {
      name?: string;
      email?: string;
      role?: string;
      department?: string;
      description?: string;
      skills?: string[];
      isActive?: boolean;
    };

    if (name !== undefined && !name.trim()) {
      throw new ValidationError("name cannot be empty");
    }

    const updated = await prisma.directReport.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(email !== undefined ? { email: email.trim().toLowerCase() } : {}),
        ...(role !== undefined ? { role: role.trim() || null } : {}),
        ...(department !== undefined ? { department: department.trim() || null } : {}),
        ...(description !== undefined ? { description: description.trim() || null } : {}),
        ...(skills !== undefined ? { skills } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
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

    const existing = await prisma.directReport.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) throw new NotFoundError("Direct report not found");

    await prisma.directReport.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
