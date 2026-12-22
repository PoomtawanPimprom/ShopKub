import { NextRequest, NextResponse } from "next/server";
import { withErrorHandler, type RouteContext } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export async function GET(
  _request: NextRequest,
  { params }: RouteContext<{ id: string }>
) {
  const { id } = await params;
  const discount = await prisma.discount.findUnique({
    where: { id: Number(id) },
  });
  return NextResponse.json(discount);
}

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const { name, code, discountAmount, isActive } = await request.json();
  const discount = await prisma.discount.update({
    where: { id: Number(id) },
    data: { name, code, discountAmount, isActive },
  });
  return NextResponse.json(discount);
});

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await prisma.discount.delete({ where: { id: Number(id) } });
    return new NextResponse("Promotion delete successfully", { status: 201 });
  }
);
