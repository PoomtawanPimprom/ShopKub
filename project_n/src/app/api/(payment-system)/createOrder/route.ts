import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId, OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { requireStock, StockError } from "../stock";

const DEFAULT_TRANSPORT_ID = 1;

interface OrderItemInput {
  productId: number | string;
  quantity: number | string;
  color?: string;
  size?: string;
}

const invalidOrder = () =>
  NextResponse.json(
    { message: "โปรดเลือกสินค้าที่ต้องการชำระ" },
    { status: 400 }
  );

function orderErrorResponse(error: unknown) {
  if (error instanceof StockError) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
  return jsonError((message) => ({ error: message }))(error);
}

export const POST = withErrorHandler(async (request) => {
  const user = await requireUser();
  const { items } = await request.json();
  if (!Array.isArray(items) || items.length === 0) return invalidOrder();

  // Price and store come from the product, never from the client.
  const products = await prisma.product.findMany({
    where: {
      id: { in: items.map((item: OrderItemInput) => Number(item.productId)) },
      deletedAt: null,
    },
    select: { id: true, price: true, storeID: true },
  });
  const orderItems = [];
  let total = 0;
  for (const item of items as OrderItemInput[]) {
    const product = products.find(({ id }) => id === Number(item.productId));
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity <= 0) {
      return invalidOrder();
    }
    total += product.price * quantity;
    orderItems.push({
      productId: product.id,
      storeId: product.storeID,
      quantity,
      unitPrice: product.price,
      color: item.color || "",
      size: item.size || "",
      orderItemStatusId: OrderItemStatusId.Unpaid,
    });
  }

  // Checked before the buyer transfers any money.
  await requireStock(prisma, orderItems);

  const orderDetail = await prisma.orderDetail.create({
    data: {
      userId: user.id,
      orderStatusId: OrderStatusId.InProgress,
      transportId: DEFAULT_TRANSPORT_ID,
      discountId: null,
      total,
    },
  });
  await prisma.orderItem.createMany({
    data: orderItems.map((item) => ({
      ...item,
      orderDetailId: orderDetail.id,
    })),
  });

  return NextResponse.json(
    { message: "crate order success", orderDetailId: orderDetail.id },
    { status: 200 }
  );
}, orderErrorResponse);
