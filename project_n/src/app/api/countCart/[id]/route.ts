import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Total quantity in a user's cart (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const userId = Number(id);
  if (isNaN(userId)) {
    return new NextResponse("Invalid user ID", { status: 400 });
  }
  await requireSelfOrAdmin(userId);

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    select: { quantity: true },
  });
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  return NextResponse.json(totalQuantity, { status: 200 });
});
