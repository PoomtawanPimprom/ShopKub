import type { CartItem, Inventory } from "@prisma/client";
import { NextResponse } from "next/server";
import { describeRequestError } from "@/lib/api/requestError";
import prisma from "@/lib/prisma/db";

/** A cart request that cannot be done; its message is shown to the buyer. */
class CartError extends Error {}

export function cartErrorResponse(error: any) {
  if (error instanceof CartError) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
  console.error(error);
  const { status, message } = describeRequestError(error, 409) ?? {
    status: 500,
    message: error.message || "Unknown error occurred",
  };
  return NextResponse.json({ message }, { status });
}

interface Variant {
  size?: string | null;
  color?: string | null;
}

/** "No size" and "no color" are stored as null or "", which mean the same. */
export const isSameVariant = (a: Variant, b: Variant): boolean =>
  (a.size || "") === (b.size || "") && (a.color || "") === (b.color || "");

/**
 * The product's inventory row with this size and color. Throws when the product
 * comes in sizes or colors and none was chosen, or when there is no such row.
 */
export async function requireInventory(
  productId: unknown,
  variant: Variant
): Promise<Inventory> {
  // Number() because Prisma ignores an undefined filter and would match any product.
  const inventories = await prisma.inventory.findMany({
    where: { productID: Number(productId) },
  });
  if (!variant.size && inventories.some(({ size }) => size)) {
    throw new CartError("กรุณาเลือกขนาดก่อนทำการเพิ่มลงตะกร้า");
  }
  if (!variant.color && inventories.some(({ color }) => color)) {
    throw new CartError("กรุณาเลือกสีก่อนทำการเพิ่มลงตะกร้า");
  }
  const inventory = inventories.find((row) => isSameVariant(row, variant));
  if (!inventory) {
    throw new CartError("ไม่พบสินค้าตามขนาดหรือสีที่เลือก");
  }
  return inventory;
}

/** The user's cart items that hold this inventory row. */
export async function findCartItems(
  userId: number,
  inventory: Inventory
): Promise<CartItem[]> {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId, productId: inventory.productID },
    orderBy: { id: "asc" },
  });
  return cartItems.filter((item) => isSameVariant(item, inventory));
}

/** Checks that the stock covers `quantity` on top of what `cartItems` hold. */
export function assertEnoughStock(
  inventory: Inventory,
  cartItems: CartItem[],
  quantity: number
) {
  if (inventory.quantity <= 0) {
    throw new CartError("สินค้าหมดแล้ว");
  }
  const inCart = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  if (inCart + quantity > inventory.quantity) {
    throw new CartError(
      `สินค้าไม่พอ เหลือ ${inventory.quantity} ชิ้น` +
        (inCart > 0 ? ` และมีในตะกร้าแล้ว ${inCart} ชิ้น` : "")
    );
  }
}
