import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export async function GET() {
  const discounts = await prisma.discount.findMany();
  return NextResponse.json(discounts);
}

export const POST = withErrorHandler(async (request) => {
  const { name, code, discountAmount, isActive } = await request.json();
  await prisma.discount.create({
    data: { name, code, discountAmount, isActive },
  });
  return new NextResponse("Discount created successfully", { status: 201 });
});
