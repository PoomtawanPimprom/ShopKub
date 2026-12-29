import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import {
  assertEnoughStock,
  cartErrorResponse,
  findCartItems,
  requireInventory,
} from "./stock";

export const POST = withErrorHandler(async (request) => {
  const { id: userId } = await requireUser();
  const { productId, color, size, quantity } = await request.json();

  const inventory = await requireInventory(productId, { size, color });
  const cartItems = await findCartItems(userId, inventory);
  assertEnoughStock(inventory, cartItems, quantity);

  // Saved as in the inventory, so that the cart page finds the same row.
  const variant = { size: inventory.size, color: inventory.color };
  const [existingItem] = cartItems;
  if (existingItem) {
    const updatedItem = await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { ...variant, quantity: existingItem.quantity + quantity },
    });
    return NextResponse.json(
      { message: "Cart updated successfully", data: updatedItem },
      { status: 200 }
    );
  }

  const newItem = await prisma.cartItem.create({
    data: { userId, productId: inventory.productID, ...variant, quantity },
  });
  return NextResponse.json(
    { message: "Cart created successfully", data: newItem },
    { status: 201 }
  );
}, cartErrorResponse);
