import { NextResponse } from "next/server";
import prisma from "@/lib/prisma/db";

export async function GET() {
  const discounts = await prisma.discount.findMany({
    where: { isActive: true },
  });
  return NextResponse.json(discounts);
}
