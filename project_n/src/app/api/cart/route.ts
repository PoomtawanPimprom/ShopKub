import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { describeRequestError } from "@/lib/api/requestError";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

async function assertEnoughStock(
  color: string,
  size: string,
  quantity: number
) {
  // NOTE: not filtered by product, so this checks any product with this color and size.
  const stock = await prisma.inventory.findFirst({ where: { color, size } });
  if (!stock) {
    throw new Error("internal error");
  }
  if (stock.quantity === 0) {
    throw new Error("สินค้าหมดแล้ว");
  }
  if (stock.quantity - quantity < 0) {
    throw new Error("สินค้าไม่พอ");
  }
}

function cartErrorResponse(error: any) {
  console.error(error);
  const { status, message } = describeRequestError(error, 409) ?? {
    status: 500,
    message: error.message || "Unknown error occurred",
  };
  return NextResponse.json({ message }, { status });
}

export const POST = withErrorHandler(async (request) => {
  const { id: userId } = await requireUser();
  const { productId, color, size, quantity } = await request.json();

  const existingItem = await prisma.cartItem.findFirst({
    where: { userId, productId, color, size },
  });
  await assertEnoughStock(color, size, quantity);

  if (existingItem) {
    const updatedItem = await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
    return NextResponse.json(
      { message: "Cart updated successfully", data: updatedItem },
      { status: 200 }
    );
  }

  const newItem = await prisma.cartItem.create({
    data: { userId, productId, color, size, quantity },
  });
  return NextResponse.json(
    { message: "Cart created successfully", data: newItem },
    { status: 201 }
  );
}, cartErrorResponse);
