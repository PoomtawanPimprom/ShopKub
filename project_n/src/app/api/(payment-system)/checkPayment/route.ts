import { NextRequest, NextResponse } from "next/server";
import type { OrderItem } from "@prisma/client";
import {
  AddressStatusId,
  OrderItemStatusId,
  OrderStatusId,
  PaymentStatusId,
} from "@/lib/constants";
import { sendMail } from "@/lib/mailer";
import prisma from "@/lib/prisma/db";

const LOW_STOCK_THRESHOLD = 5;

function sendLowStockAlert(productName: string, storeEmail: string) {
  return sendMail({
    from: process.env.EMAIL_USER,
    to: storeEmail,
    subject: "แจ้งเตือนสินค้าใกล้หมด",
    text: `สินค้าชื่อ "${productName}" ใกล้หมดแล้ว! กรุณาเติมสต็อก`,
  });
}

function sendToShipAlert(storeEmail: string) {
  return sendMail({
    from: process.env.EMAIL_USER,
    to: storeEmail,
    subject: "แจ้งเตือนสินค้าต้องส่ง",
    text: `มีสินค้าต้องส่งแล้ว อย่าลืมส่งนะะะะะะ`,
  });
}

/** Marks the payment and its order as paid and returns the order's items. */
async function markOrderAsPaid(
  orderDetailId: number,
  paymentId: number,
  userAddressId?: number
): Promise<OrderItem[]> {
  await prisma.payment.update({
    where: { id: paymentId },
    data: { paymentStatusId: PaymentStatusId.Paid },
  });
  const orderDetail = await prisma.orderDetail.update({
    where: { id: orderDetailId },
    data: { paymentId, orderStatusId: OrderStatusId.Completed },
  });
  await prisma.orderItem.updateMany({
    where: { orderDetailId },
    data: { orderItemStatusId: OrderItemStatusId.ToShip, userAddressId },
  });
  return prisma.orderItem.findMany({
    where: { orderDetailId: orderDetail.id },
  });
}

/** Moves the ordered quantity from stock to the product's sales counter. */
async function deductStock({ productId, size, color, quantity }: OrderItem) {
  const inventoryKey = {
    productID_size_color: {
      productID: productId,
      size: size || "",
      color: color || "",
    },
  };

  const inventory = await prisma.inventory.findUnique({
    where: inventoryKey,
    include: { product: { select: { name: true } } },
  });
  if (!inventory) {
    throw new Error(`ไม่พบสินค้ารหัส ${productId} ในสต็อก`);
  }
  if (inventory.quantity - quantity < 0) {
    throw new Error(`${inventory.product.name} เหลือจำนวนไม่พอ!`);
  }
  if (inventory.quantity === 0) {
    throw new Error(`${inventory.product.name} หมดแล้ว!`);
  }

  await prisma.inventory.update({
    where: inventoryKey,
    data: { quantity: { decrement: quantity } },
  });
  await prisma.product.update({
    where: { id: productId },
    data: { sales: { increment: quantity } },
  });

  const updatedInventory = await prisma.inventory.findUnique({
    where: inventoryKey,
  });
  return updatedInventory?.quantity;
}

async function alertIfLowStock(productId: number, remaining?: number) {
  if (!remaining || remaining > LOW_STOCK_THRESHOLD) return;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      name: true,
      store: { select: { user: { select: { email: true } } } },
    },
  });
  if (product?.store?.user.email) {
    await sendLowStockAlert(product.name, product.store.user.email);
  }
}

async function alertStoreToShip() {
  // NOTE: not filtered by the ordered product, so this is always the first product's store.
  const product = await prisma.product.findFirst({
    include: {
      store: { include: { user: { select: { email: true } } } },
    },
  });
  await sendToShipAlert(product?.store.user.email!);
}

export async function PUT(request: NextRequest) {
  const { paymentId, orderDetailId, userId } = await request.json();
  try {
    const defaultAddress = await prisma.userAddress.findFirst({
      where: { userId, addressStatusId: AddressStatusId.Default },
    });
    const orderItems = await markOrderAsPaid(
      orderDetailId,
      paymentId,
      defaultAddress?.id
    );

    await Promise.all(
      orderItems.map(async (orderItem) => {
        const remaining = await deductStock(orderItem);
        await alertIfLowStock(orderItem.productId, remaining);
        await alertStoreToShip();
      })
    );

    // Purchased products no longer belong in the cart.
    await prisma.cartItem.deleteMany({
      where: {
        userId,
        productId: { in: orderItems.map((item) => item.productId) },
      },
    });

    return NextResponse.json({ message: "ชำระเงินเสร็จสิ้น" }, { status: 200 });
  } catch (error: any) {
    console.error(error);
    const message =
      error.code === "ECONNRESET" ? "Database connection lost" : error.message;
    return NextResponse.json({ message }, { status: 500 });
  }
}
