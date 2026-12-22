import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  await requireAdmin();
  const discount = await prisma.discount.findUnique({
    where: { id: Number(id) },
  });
  return NextResponse.json(discount);
});

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  await requireAdmin();
  const { name, code, discountAmount, isActive } = await request.json();
  const discount = await prisma.discount.update({
    where: { id: Number(id) },
    data: { name, code, discountAmount, isActive },
  });
  return NextResponse.json(discount);
});

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await requireAdmin();
    await prisma.discount.delete({ where: { id: Number(id) } });
    return new NextResponse("Promotion delete successfully", { status: 201 });
  }
);
