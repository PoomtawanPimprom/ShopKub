import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

/** Every orderItem route reports its failures with this same message. */
export const fetchFailed = rethrowAs("Failed to fetch user address");

/** Ids of the user's orders that have been paid. */
export async function findPaidOrderIds(userId: number): Promise<number[]> {
  const orders = await prisma.orderDetail.findMany({
    where: { userId, orderStatusId: OrderStatusId.Completed },
    select: { id: true },
  });
  return orders.map((order) => order.id);
}

/** Drops the orders whose filtered OrderItem relation came back empty. */
export function withoutEmptyOrders<T extends { OrderItem: unknown[] }>(
  orders: T[]
): T[] {
  return orders.filter((order) => order.OrderItem.length > 0);
}

/**
 * PUT handler shared by toReceive and waitToShip (id = orderItemId). A shipped
 * item can no longer be cancelled: the store may have withdrawn its money.
 */
export const cancelOrderItem = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const orderItem = Number(id)
      ? await prisma.orderItem.findUnique({
          where: { id: Number(id) },
          select: { orderDetail: { select: { userId: true } } },
        })
      : null;
    await requireSelfOrAdmin(orderItem?.orderDetail?.userId);

    const { count } = await prisma.orderItem.updateMany({
      where: { id: Number(id), orderItemStatusId: OrderItemStatusId.ToShip },
      data: { orderItemStatusId: OrderItemStatusId.Cancelled },
    });
    if (count === 0) {
      return NextResponse.json(
        { message: "ยกเลิกได้เฉพาะสินค้าที่ยังไม่จัดส่ง" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: "update successfully" },
      { status: 200 }
    );
  },
  fetchFailed
);
