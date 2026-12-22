import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

// id = orderDetailId
export const PUT = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const orderDetailId = Number(id);

  const orderDetail = await prisma.orderDetail.update({
    where: { id: orderDetailId },
    data: { orderStatusId: OrderStatusId.Cancelled },
  });
  await prisma.orderItem.updateMany({
    where: { orderDetailId },
    data: { orderItemStatusId: OrderItemStatusId.Cancelled },
  });

  // Detach the discount so the user can use it again.
  if (orderDetail.discountId !== null) {
    await prisma.orderDetail.update({
      where: { id: orderDetailId },
      data: { discountId: null },
    });
  }

  return NextResponse.json({ message: "ยกเลิกรายการสำเร็จ" }, { status: 200 });
});
