import { OrderItemStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const WITHDRAWABLE_RATE = 0.8;
export const MIN_WITHDRAWAL = 1000;

/**
 * Shipped items of the store that have not been withdrawn yet, and their value
 * at the price the buyers paid. Items without a recorded price do not count;
 * prisma/backfill.sql fills it in for old orders.
 */
export async function getStoreBalance(storeId: number) {
  const orderItems = await prisma.orderItem.findMany({
    select: { id: true, quantity: true, unitPrice: true },
    where: {
      storeId,
      Already_withdrawn: WithdrawnState.NotWithdrawn,
      orderItemStatusId: OrderItemStatusId.Received,
      unitPrice: { not: null },
    },
  });
  const amount = orderItems.reduce(
    (sum, { quantity, unitPrice }) => sum + quantity * (unitPrice ?? 0),
    0
  );
  return {
    amount,
    withdrawable: amount * WITHDRAWABLE_RATE,
    orderItemIds: orderItems.map((item) => item.id),
  };
}
