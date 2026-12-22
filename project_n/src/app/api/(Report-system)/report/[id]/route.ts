import { NextResponse } from "next/server";
import { requireAdmin, requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const report = await prisma.report.findUnique({
    where: { id: Number(id) },
    include: {
      product: { select: { id: true, name: true } },
      user: { select: { id: true, name: true } },
      reportCategory: true,
    },
  });
  await requireSelfOrAdmin(report?.userId);
  return NextResponse.json(report);
});

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  await requireAdmin();
  const { comment, userId, productId } = await request.json();
  const report = await prisma.report.update({
    where: { id: Number(id) },
    data: { comment, userId, productId },
  });
  return NextResponse.json(report);
});

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await requireAdmin();
    const report = await prisma.report.delete({ where: { id: Number(id) } });
    return NextResponse.json(report);
  }
);
