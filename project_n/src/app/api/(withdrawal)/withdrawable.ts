import { OrderItemStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const WITHDRAWABLE_RATE = 0.8;
export const MIN_WITHDRAWAL = 1000;

/** Shipped items of the store that have not been withdrawn yet, and their value. */
export async function getStoreBalance(storeId: number) {
  const orderItems = await prisma.orderItem.findMany({
    select: { id: true, product: { select: { price: true } } },
    where: {
      storeId,
      Already_withdrawn: WithdrawnState.NotWithdrawn,
      orderItemStatusId: OrderItemStatusId.Received,
    },
  });
  const amount = orderItems.reduce((sum, item) => sum + item.product.price, 0);
  return {
    amount,
    withdrawable: amount * WITHDRAWABLE_RATE,
    orderItemIds: orderItems.map((item) => item.id),
  };
}
