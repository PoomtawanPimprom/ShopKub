import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { fetchFailed } from "../../shared";

export const GET = withErrorHandler<{ userId: string }>(
  async (_request, { userId }) => {
    await requireSelfOrAdmin(userId);
    const orders = await prisma.orderDetail.findMany({
      where: {
        userId: Number(userId),
        orderStatusId: OrderStatusId.InProgress,
      },
      select: {
        id: true,
        createdAt: true,
        OrderItem: {
          include: {
            product: { include: { store: { select: { name: true } } } },
          },
        },
      },
    });
    return NextResponse.json(orders, { status: 200 });
  },
  fetchFailed
);
