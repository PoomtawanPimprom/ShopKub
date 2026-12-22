import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { cancelOrderItem, fetchFailed, findPaidOrderIds } from "../../shared";

// id = userId
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const orderItems = await prisma.orderItem.findMany({
    where: {
      orderDetailId: { in: await findPaidOrderIds(Number(id)) },
      orderItemStatusId: OrderItemStatusId.Received,
    },
    include: { product: true },
    orderBy: { orderDetailId: "desc" },
  });
  return NextResponse.json(orderItems, { status: 200 });
}, fetchFailed);

export const PUT = cancelOrderItem;
