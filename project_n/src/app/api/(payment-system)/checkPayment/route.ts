import { NextResponse } from "next/server";
import { Prisma, type OrderItem } from "@prisma/client";
import { withErrorHandler } from "@/lib/api/routeHandler";
import {
  AddressStatusId,
  OrderItemStatusId,
  OrderStatusId,
  PaymentStatusId,
} from "@/lib/constants";
import { sendMail } from "@/lib/mailer";
import prisma from "@/lib/prisma/db";
import { getAmountDue, requireOpenOrder } from "../order";
import { SlipError, markMoneySlip, slipMarker, verifySlip } from "../slip";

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

/**
 * Marks the payment and its order as paid by the slip and returns the order's
 * items. Serializable, so that a slip sent twice at once cannot pay twice.
 */
function markOrderAsPaid(
  order: Awaited<ReturnType<typeof requireOpenOrder>>,
  paymentId: number,
  transRef: string,
  userAddressId?: number
): Promise<OrderItem[]> {
  return prisma.$transaction(
    async (tx) => {
      const usedSlip = await tx.payment.findFirst({
        where: {
          paymentStatusId: PaymentStatusId.Paid,
          moneySlip: { endsWith: slipMarker(transRef) },
        },
        select: { id: true },
      });
      if (usedSlip) throw new SlipError("สลิปนี้ถูกใช้ไปแล้ว");

      // Fails when the order changed after its amount was calculated.
      await tx.orderDetail.update({
        where: {
          id: order.id,
          orderStatusId: OrderStatusId.InProgress,
          paymentId,
          transportId: order.transportId,
          discountId: order.discountId,
        },
        data: { orderStatusId: OrderStatusId.Completed },
      });
      const payment = await tx.payment.findUniqueOrThrow({
        where: { id: paymentId },
      });
      await tx.payment.update({
        where: { id: paymentId },
        data: {
          paymentStatusId: PaymentStatusId.Paid,
          moneySlip: markMoneySlip(payment.moneySlip, transRef),
        },
      });
      await tx.orderItem.updateMany({
        where: { orderDetailId: order.id },
        data: { orderItemStatusId: OrderItemStatusId.ToShip, userAddressId },
      });
      return tx.orderItem.findMany({ where: { orderDetailId: order.id } });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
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

function paymentErrorResponse(error: any) {
  if (error instanceof SlipError) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
  console.error(error);
  const message =
    error.code === "ECONNRESET" ? "Database connection lost" : error.message;
  return NextResponse.json({ message }, { status: 500 });
}

// Form data: orderDetailId, paymentId (from createPayment) and the slip image (file)
export const POST = withErrorHandler(async (request) => {
  const formData = await request.formData();
  const order = await requireOpenOrder(formData.get("orderDetailId"));
  const { userId, paymentId } = order;
  if (!paymentId || paymentId !== Number(formData.get("paymentId"))) {
    throw new Error("ข้อมูล payment ไม่ครบถ้วน");
  }

  const transRef = await verifySlip(
    formData.get("file"),
    getAmountDue(order),
    order.createdAt
  );
  const defaultAddress = await prisma.userAddress.findFirst({
    where: { userId, addressStatusId: AddressStatusId.Default },
  });
  const orderItems = await markOrderAsPaid(
    order,
    paymentId,
    transRef,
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
}, paymentErrorResponse);
