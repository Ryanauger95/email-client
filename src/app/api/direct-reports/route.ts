/**
 * GET /api/direct-reports  — List direct reports
 * POST /api/direct-reports — Add a new direct report
 */

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AuthError, ValidationError, formatErrorResponse } from "@/lib/utils/errors";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const reports = await prisma.directReport.findMany({
      where: { userId: session.userId },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ directReports: reports });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) throw new AuthError("Not authenticated");

    const body = await request.json();
    const { name, email, role, department, description, skills } = body as {
      name?: string;
      email?: string;
      role?: string;
      department?: string;
      description?: string;
      skills?: string[];
    };

    if (!name?.trim()) throw new ValidationError("name is required");
    if (!email?.trim()) throw new ValidationError("email is required");

    const report = await prisma.directReport.create({
      data: {
        userId: session.userId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: role?.trim() || null,
        department: department?.trim() || null,
        description: description?.trim() || null,
        skills: skills ?? [],
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    const formatted = formatErrorResponse(error);
    return NextResponse.json(formatted, { status: formatted.error.statusCode });
  }
}
