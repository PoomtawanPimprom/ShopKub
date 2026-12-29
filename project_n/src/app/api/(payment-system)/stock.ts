import type { Prisma } from "@prisma/client";
import { isSameVariant } from "@/app/api/cart/stock";

/** The stock does not cover the ordered items; its message is shown to the buyer. */
export class StockError extends Error {}

interface OrderedItem {
  productId: number;
  size?: string | null;
  color?: string | null;
  quantity: number;
}

interface StockLine {
  inventoryId: number;
  productId: number;
  /** Product name with the size and color, for messages. */
  label: string;
  available: number;
  ordered: number;
}

function describeProduct(name: string, { size, color }: OrderedItem): string {
  const variant = [size && `ขนาด ${size}`, color && `สี ${color}`]
    .filter(Boolean)
    .join(" ");
  return variant ? `"${name}" (${variant})` : `"${name}"`;
}

const describeShortage = ({ label, available, ordered }: StockLine): string =>
  available > 0
    ? `สินค้า ${label} เหลือ ${available} ชิ้น ไม่พอกับที่สั่ง ${ordered} ชิ้น`
    : `สินค้า ${label} หมดแล้ว`;

/**
 * The inventory rows of the ordered items, with the quantities of equal items
 * added up. Throws a StockError when a row is missing or does not have enough.
 */
export async function requireStock(
  db: Prisma.TransactionClient,
  items: OrderedItem[]
): Promise<StockLine[]> {
  const products = await db.product.findMany({
    where: { id: { in: items.map((item) => item.productId) } },
    select: { id: true, name: true, Inventory: { orderBy: { id: "asc" } } },
  });

  const lines = new Map<number, StockLine>();
  const problems: string[] = [];
  for (const item of items) {
    const product = products.find(({ id }) => id === item.productId);
    const label = describeProduct(product?.name ?? `${item.productId}`, item);
    const inventory = product?.Inventory.find((row) =>
      isSameVariant(row, item)
    );
    if (!inventory) {
      problems.push(`ไม่พบสินค้า ${label} ในสต็อก`);
      continue;
    }
    const line = lines.get(inventory.id) ?? {
      inventoryId: inventory.id,
      productId: item.productId,
      label,
      available: inventory.quantity,
      ordered: 0,
    };
    line.ordered += item.quantity;
    lines.set(inventory.id, line);
  }

  const stockLines = [...lines.values()];
  problems.push(
    ...stockLines
      .filter((line) => line.ordered > line.available)
      .map(describeShortage)
  );
  if (problems.length > 0) throw new StockError(problems.join(", "));
  return stockLines;
}

/**
 * Moves the ordered quantities from stock to the products' sales counters and
 * returns what is left. Has to run in a transaction, so that nothing is
 * deducted when one of the items is short.
 */
export async function deductStock(
  tx: Prisma.TransactionClient,
  items: OrderedItem[]
): Promise<{ productId: number; remaining: number }[]> {
  const lines = await requireStock(tx, items);
  // Always in the same order, so that simultaneous payments do not deadlock.
  lines.sort((a, b) => a.inventoryId - b.inventoryId);

  const result = [];
  for (const line of lines) {
    // Matches nothing when a simultaneous payment took the stock meanwhile.
    const { count } = await tx.inventory.updateMany({
      where: { id: line.inventoryId, quantity: { gte: line.ordered } },
      data: { quantity: { decrement: line.ordered } },
    });
    if (count === 0) {
      throw new StockError(`สินค้า ${line.label} เหลือไม่พอ`);
    }
    const { quantity } = await tx.inventory.findUniqueOrThrow({
      where: { id: line.inventoryId },
    });
    result.push({ productId: line.productId, remaining: quantity });
  }
  for (const line of lines.sort((a, b) => a.productId - b.productId)) {
    await tx.product.update({
      where: { id: line.productId },
      data: { sales: { increment: line.ordered } },
    });
  }
  return result;
}
