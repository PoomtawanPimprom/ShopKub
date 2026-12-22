import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { requireOpenOrder } from "../../order";

// id = orderDetailId
export const PUT = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const order = await requireOpenOrder(id);

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.orderDetail.updateMany({
      where: { id: order.id, orderStatusId: OrderStatusId.InProgress },
      data: {
        orderStatusId: OrderStatusId.Cancelled,
        // Detach the discount so the user can use it again.
        discountId: null,
      },
    });
    // It was paid in the meantime.
    if (count === 0) throw new Error("ไม่พบรายการสั่งซื้อที่รอชำระเงิน");

    await tx.orderItem.updateMany({
      where: { orderDetailId: order.id },
      data: { orderItemStatusId: OrderItemStatusId.Cancelled },
    });
  });

  return NextResponse.json({ message: "ยกเลิกรายการสำเร็จ" }, { status: 200 });
});
