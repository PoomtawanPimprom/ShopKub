import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { fetchFailed, withoutEmptyOrders } from "../../shared";

export const GET = withErrorHandler<{ userId: string }>(
  async (_request, { userId }) => {
    await requireSelfOrAdmin(userId);
    const orders = await prisma.orderDetail.findMany({
      where: { userId: Number(userId), orderStatusId: OrderStatusId.Completed },
      include: {
        OrderItem: {
          where: { orderItemStatusId: OrderItemStatusId.Received },
          include: { product: true },
        },
        payment: true,
        transport: true,
      },
      orderBy: { id: "desc" },
    });
    return NextResponse.json(withoutEmptyOrders(orders), { status: 200 });
  },
  fetchFailed
);
