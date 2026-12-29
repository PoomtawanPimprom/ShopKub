import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import {
  assertEnoughStock,
  cartErrorResponse,
  findCartItems,
  isSameVariant,
  requireInventory,
} from "../stock";

/** The cart item, when it belongs to the logged-in user (or they are an admin). */
async function requireCartItemOwner(cartItemId: number) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
  });
  await requireSelfOrAdmin(cartItem?.userId);
  if (!cartItem) throw new Error("ไม่พบสินค้าในตะกร้า");
  return cartItem;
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
  const current = await requireCartItemOwner(cartItemId);

  const {
    productId = current.productId,
    color = current.color,
    size = current.size,
    quantity = current.quantity,
  } = await request.json();

  // Lowering the quantity is always allowed, also when the stock has run low.
  const isSameProduct =
    productId === current.productId && isSameVariant({ size, color }, current);
  if (!isSameProduct || quantity > current.quantity) {
    const inventory = await requireInventory(productId, { size, color });
    const cartItems = await findCartItems(current.userId, inventory);
    assertEnoughStock(
      inventory,
      cartItems.filter((item) => item.id !== cartItemId),
      quantity
    );
  }

  const cartItem = await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { productId, color, size, quantity },
  });
  return NextResponse.json(cartItem);
}, cartErrorResponse);

// id = cartItemId
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const cartItemId = Number(id);
    await requireCartItemOwner(cartItemId);
    await prisma.cartItem.delete({ where: { id: cartItemId } });
    return new NextResponse("Cart delete successfully", { status: 201 });
  }
);
