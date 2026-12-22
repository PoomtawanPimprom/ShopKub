import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

/** Checks that the cart item belongs to the logged-in user (or that they are an admin). */
async function requireCartItemOwner(cartItemId: number) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    select: { userId: true },
  });
  await requireSelfOrAdmin(cartItem?.userId);
}

// Cart of a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  await requireSelfOrAdmin(id);
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: Number(id) },
    include: { product: { include: { Inventory: true, store: true } } },
  });
  return NextResponse.json(cartItems);
}, rethrowAs("Failed to fetch cart"));

// id = cartItemId
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const cartItemId = Number(id);
  await requireCartItemOwner(cartItemId);

  const { productId, color, size, quantity } = await request.json();
  const cartItem = await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { productId, color, size, quantity },
  });
  return NextResponse.json(cartItem);
});

// id = cartItemId
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const cartItemId = Number(id);
    await requireCartItemOwner(cartItemId);
    await prisma.cartItem.delete({ where: { id: cartItemId } });
    return new NextResponse("Cart delete successfully", { status: 201 });
  }
);
