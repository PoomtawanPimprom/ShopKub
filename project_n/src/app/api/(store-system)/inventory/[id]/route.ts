import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { requireProductOwner } from "@/app/api/(product-system)/product/productAccess";

interface InventoryValues {
  productID: number;
  quantity: number;
  size: string;
  color: string;
}

/**
 * Updates the inventory row when it exists. Otherwise sets the quantity of the
 * row with the same product, size and color, or creates that row.
 */
async function saveInventory(inventoryId: number, values: InventoryValues) {
  const { productID, quantity, size, color } = values;

  const existing = inventoryId
    ? await prisma.inventory.findUnique({ where: { id: inventoryId } })
    : null;
  await requireProductOwner(existing?.productID ?? productID);

  if (existing) {
    await prisma.inventory.update({
      where: { id: inventoryId },
      data: { quantity, size, color },
    });
    return;
  }

  const duplicate = await prisma.inventory.findUnique({
    where: { productID_size_color: { productID, size, color } },
  });
  if (duplicate) {
    await prisma.inventory.update({
      where: { id: duplicate.id },
      data: { quantity },
    });
    return;
  }

  await prisma.inventory.create({ data: values });
}

// Inventory of a product (id = productId)
export const GET = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search");

  const inventories = await prisma.inventory.findMany({
    where: {
      productID: Number(id),
      ...(search && { product: { name: { contains: search } } }),
    },
    include: { product: true },
    orderBy: {
      createdAt: searchParams.get("sortDate") === "asc" ? "asc" : "desc",
    },
  });
  return NextResponse.json(inventories);
});

// id = inventoryId; an id that does not exist creates or merges a row
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const { quantity, size, color, productId } = await request.json();
  await saveInventory(Number(id), {
    productID: Number(productId),
    quantity: Number(quantity),
    size,
    color,
  });
  return NextResponse.json({ message: "Update success" });
});

// id = inventoryId
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const inventory = Number(id)
      ? await prisma.inventory.findUnique({ where: { id: Number(id) } })
      : null;
    await requireProductOwner(inventory?.productID ?? NaN);

    await prisma.inventory.delete({ where: { id: Number(id) } });
    return NextResponse.json("delete success");
  }
);
