import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

interface InventoryInput {
  quantity: number | string;
  size: string;
  color: string;
}

export const GET = withErrorHandler(async () => {
  const products = await prisma.product.findMany({
    where: { deletedAt: null },
  });
  return NextResponse.json(products);
});

export const POST = withErrorHandler(async (request) => {
  const { name, description, price, storeID, image, inventory } =
    await request.json();

  const product = await prisma.product.create({
    data: { name, description, price: Number(price), storeID, image },
  });
  await Promise.all(
    inventory.map(({ quantity, size, color }: InventoryInput) =>
      prisma.inventory.create({
        data: {
          quantity: Number(quantity),
          size,
          color,
          productID: product.id,
        },
      })
    )
  );

  return NextResponse.json("create success ", { status: 200 });
});
