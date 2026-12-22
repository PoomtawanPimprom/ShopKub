import { NextResponse } from "next/server";
import { requireStoreOwner } from "@/lib/api/auth";
import prisma from "@/lib/prisma/db";

/** Lets only the owner of the product's store (or an admin) through. */
export async function requireProductOwner(productId: number): Promise<void> {
  const product = productId
    ? await prisma.product.findUnique({
        where: { id: productId },
        select: { storeID: true },
      })
    : null;
  await requireStoreOwner(product?.storeID);
}

/** A negative price would lower the total of the order it is put in. */
export const isValidPrice = (price: unknown): boolean => Number(price) >= 0;

export const invalidPrice = () =>
  NextResponse.json({ message: "ราคาควรเป็นตัวเลข" }, { status: 400 });
