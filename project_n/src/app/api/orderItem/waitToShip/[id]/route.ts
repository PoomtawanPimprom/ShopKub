import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { cancelOrderItem, fetchFailed, findPaidOrderIds } from "../../shared";

// id = userId
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  await requireSelfOrAdmin(id);
  const orderItems = await prisma.orderItem.findMany({
    select: {
      id: true,
      quantity: true,
      unitPrice: true,
      color: true,
      size: true,
      orderItemStatusId: true,
      updatedAt: true,
      product: {
        select: {
          name: true,
          image: true,
          price: true,
          storeID: true,
          store: { select: { id: true, name: true } },
        },
      },
    },
    where: {
      orderDetailId: { in: await findPaidOrderIds(Number(id)) },
      orderItemStatusId: OrderItemStatusId.ToShip,
    },
    orderBy: { orderDetailId: "desc" },
  });
  return NextResponse.json(orderItems, { status: 200 });
}, fetchFailed);

export const PUT = cancelOrderItem;
