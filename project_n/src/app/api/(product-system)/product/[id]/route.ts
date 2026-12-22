import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import {
  invalidPrice,
  isValidPrice,
  requireProductOwner,
} from "../productAccess";

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const product = await prisma.product.findUnique({
    where: { id: Number(id), deletedAt: null },
    include: { store: true },
  });
  return NextResponse.json(product);
});

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  await requireProductOwner(Number(id));
  const { name, price, description, image } = await request.json();
  if (price !== undefined && !isValidPrice(price)) return invalidPrice();

  const product = await prisma.product.update({
    where: { id: Number(id) },
    data: { name, price, description, image },
  });
  return NextResponse.json(product);
});

// Soft delete: the product stays for past orders, its stock and cart entries go.
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const productId = Number(id);
    await requireProductOwner(productId);

    await prisma.product.update({
      where: { id: productId },
      data: { deletedAt: new Date() },
    });
    await prisma.inventory.deleteMany({ where: { productID: productId } });
    await prisma.cartItem.deleteMany({ where: { productId } });
    return NextResponse.json("deleted successfully");
  }
);
