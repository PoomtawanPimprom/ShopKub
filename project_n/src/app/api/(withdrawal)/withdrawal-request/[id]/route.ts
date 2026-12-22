import { NextResponse } from "next/server";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

// Amount a store can withdraw (id = storeId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const orderItems = await prisma.orderItem.findMany({
    select: { product: { select: { price: true } } },
    where: {
      storeId: Number(id),
      Already_withdrawn: WithdrawnState.NotWithdrawn,
      orderItemStatusId: OrderItemStatusId.Received,
    },
  });
  const amount = orderItems.reduce((sum, item) => sum + item.product.price, 0);

  return NextResponse.json({ success: true, amount });
}, jsonError({ success: false, error: "Approval failed" }));
