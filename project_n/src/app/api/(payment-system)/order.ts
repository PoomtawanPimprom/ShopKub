import { requireSelfOrAdmin } from "@/lib/api/auth";
import { OrderStatusId } from "@/lib/constants";
import { getUnitPrice } from "@/lib/orderPrice";
import prisma from "@/lib/prisma/db";

/**
 * The buyer's order while it can still be changed or paid. Throws an AuthError
 * for anyone but the buyer or an admin.
 */
export async function requireOpenOrder(orderDetailId: unknown) {
  const id = Number(orderDetailId);
  const order = id
    ? await prisma.orderDetail.findUnique({
        where: { id },
        include: {
          transport: { select: { transportPrice: true } },
          discount: { select: { discountAmount: true } },
          OrderItem: {
            select: {
              id: true,
              quantity: true,
              unitPrice: true,
              product: { select: { price: true } },
            },
          },
        },
      })
    : null;
  await requireSelfOrAdmin(order?.userId);
  if (order?.orderStatusId !== OrderStatusId.InProgress) {
    throw new Error("ไม่พบรายการสั่งซื้อที่รอชำระเงิน");
  }
  return order;
}

type OpenOrder = Awaited<ReturnType<typeof requireOpenOrder>>;

/** Amount the buyer has to pay: items plus shipping, minus the discount. */
export function getAmountDue(order: OpenOrder): number {
  const itemsTotal = order.OrderItem.reduce(
    (sum, item) => sum + item.quantity * getUnitPrice(item),
    0
  );
  return (
    itemsTotal +
    (order.transport?.transportPrice ?? 0) -
    (order.discount?.discountAmount ?? 0)
  );
}
