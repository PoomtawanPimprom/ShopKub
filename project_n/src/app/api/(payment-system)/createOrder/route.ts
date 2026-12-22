import { NextResponse } from "next/server";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const DEFAULT_TRANSPORT_ID = 1;

interface OrderItemInput {
  productId: number | string;
  storeId: number | string;
  quantity: number | string;
  color?: string;
  size?: string;
}

async function calculateTotal(items: OrderItemInput[]): Promise<number> {
  let total = 0;
  for (const item of items) {
    const product = await prisma.product.findUnique({
      where: { id: Number(item.productId) },
    });
    if (product) {
      total += product.price * Number(item.quantity);
    }
  }
  return total;
}

export const POST = withErrorHandler(async (request) => {
  const { userId, items } = await request.json();
  if (!userId || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { message: "โปรดเลือกสินค้าที่ต้องการชำระ" },
      { status: 400 }
    );
  }

  const orderDetail = await prisma.orderDetail.create({
    data: {
      userId,
      orderStatusId: OrderStatusId.InProgress,
      transportId: DEFAULT_TRANSPORT_ID,
      discountId: null,
      total: await calculateTotal(items),
    },
  });

  await prisma.orderItem.createMany({
    data: items.map((item: OrderItemInput) => ({
      orderDetailId: orderDetail.id,
      productId: Number(item.productId),
      storeId: Number(item.storeId),
      quantity: Number(item.quantity),
      color: item.color || "",
      size: item.size || "",
      orderItemStatusId: OrderItemStatusId.Unpaid,
    })),
  });

  return NextResponse.json(
    { message: "crate order success", orderDetailId: orderDetail.id },
    { status: 200 }
  );
}, jsonError((message) => ({ error: message })));
