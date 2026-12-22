import { NextResponse } from "next/server";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Cart of a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: Number(id) },
    include: { product: { include: { Inventory: true, store: true } } },
  });
  return NextResponse.json(cartItems);
}, rethrowAs("Failed to fetch cart"));

// id = cartItemId
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const { userId, productId, color, size, quantity } = await request.json();
  const cartItem = await prisma.cartItem.update({
    where: { id: Number(id) },
    data: { userId, productId, color, size, quantity },
  });
  return NextResponse.json(cartItem);
});

// id = cartItemId
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await prisma.cartItem.delete({ where: { id: Number(id) } });
    return new NextResponse("Cart delete successfully", { status: 201 });
  }
);
