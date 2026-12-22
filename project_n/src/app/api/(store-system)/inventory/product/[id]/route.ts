import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// First inventory row of a product (id = productId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const inventory = await prisma.inventory.findFirst({
    where: { productID: Number(id) },
  });
  return NextResponse.json(inventory);
});
