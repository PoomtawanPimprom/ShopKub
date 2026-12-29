import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { withErrorHandler } from "@/lib/api/routeHandler";
import {
  AddressStatusId,
  OrderItemStatusId,
  OrderStatusId,
  PaymentStatusId,
} from "@/lib/constants";
import { sendMail } from "@/lib/mailer";
import { getUnitPrice } from "@/lib/orderPrice";
import prisma from "@/lib/prisma/db";
import { getAmountDue, requireOpenOrder } from "../order";
import { SlipError, verifySlip } from "../slip";
import { deductStock, StockError } from "../stock";

type OpenOrder = Awaited<ReturnType<typeof requireOpenOrder>>;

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

/** Runs `save`, which stores a slip's reference; a slip cannot be used twice. */
async function claimSlip<T>(save: () => Promise<T>): Promise<T> {
  try {
    return await save();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new SlipError("สลิปนี้ถูกใช้ไปแล้ว");
    }
    throw error;
  }
}

/**
 * Marks the payment and its order as paid by the slip, deducts the stock and
 * takes the products out of the cart: all of it, or nothing when it throws.
 */
function settleOrder(
  order: OpenOrder,
  paymentId: number,
  slipRef: string,
  userAddressId?: number
) {
  return claimSlip(() =>
    prisma.$transaction(async (tx) => {
      // Matches nothing when the order changed after its amount was calculated,
      // or was paid by a simultaneous request.
      const { count } = await tx.orderDetail.updateMany({
        where: {
          id: order.id,
          orderStatusId: OrderStatusId.InProgress,
          paymentId,
          transportId: order.transportId,
          discountId: order.discountId,
        },
        data: { orderStatusId: OrderStatusId.Completed },
      });
      if (count === 0) {
        throw new Error("รายการสั่งซื้อมีการเปลี่ยนแปลง กรุณาลองใหม่");
      }
      // Before the stock, so that a used slip is never taken for a new transfer.
      await tx.payment.update({
        where: { id: paymentId },
        data: { paymentStatusId: PaymentStatusId.Paid, slipRef },
      });
      for (const item of order.OrderItem) {
        await tx.orderItem.update({
          where: { id: item.id },
          data: {
            orderItemStatusId: OrderItemStatusId.ToShip,
            userAddressId,
            // Orders from before prices were fixed do not have one yet.
            unitPrice: getUnitPrice(item),
          },
        });
      }

      const orderItems = await tx.orderItem.findMany({
        where: { orderDetailId: order.id },
      });
      const stock = await deductStock(tx, orderItems);
      // Purchased products no longer belong in the cart.
      await tx.cartItem.deleteMany({
        where: {
          userId: order.userId,
          productId: { in: orderItems.map((item) => item.productId) },
        },
      });
      return { orderItems, stock };
    })
  );
}

/**
 * The transfer is real but the stock is gone. The order stays unpaid and its
 * payment keeps the slip's reference, so the money can be traced, the same slip
 * can be sent again once there is stock, and no other order can use it.
 */
async function holdPayment(
  order: OpenOrder,
  paymentId: number,
  slipRef: string,
  shortage: string
) {
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (payment?.slipRef !== slipRef) {
    await claimSlip(() =>
      prisma.payment.update({ where: { id: paymentId }, data: { slipRef } })
    );
    await sendAlerts([sendHeldPaymentAlerts(order, slipRef, shortage)]);
  }
  return NextResponse.json(
    {
      message: `ได้รับเงินโอนแล้ว แต่${shortage} คำสั่งซื้อเลขที่ ${order.id} ยังอยู่ ไม่ต้องโอนซ้ำ ส่งสลิปเดิมอีกครั้งในหน้านี้เมื่อมีสินค้า หรือติดต่อเราเพื่อขอเงินคืน`,
    },
    { status: 409 }
  );
}

async function sendHeldPaymentAlerts(
  order: OpenOrder,
  slipRef: string,
  shortage: string
) {
  const buyer = await prisma.user.findUnique({
    where: { id: order.userId },
    select: { email: true },
  });
  const details = `คำสั่งซื้อเลขที่ ${order.id}\nยอดเงิน ${getAmountDue(order)} บาท\nเลขอ้างอิงสลิป ${slipRef}\n${shortage}`;
  // No other page lists unpaid orders.
  const paymentUrl = `${process.env.NEXTAUTH_URL ?? ""}/payment/${order.id}`;
  await sendAlerts([
    sendMail({
      from: process.env.EMAIL_USER,
      to: buyer?.email,
      subject: `ได้รับเงินโอนแล้ว แต่สินค้าไม่พอ (คำสั่งซื้อเลขที่ ${order.id})`,
      text: `${details}\n\nไม่ต้องโอนซ้ำ ส่งสลิปเดิมอีกครั้งเมื่อมีสินค้าที่ ${paymentUrl} หรือตอบกลับอีเมลนี้เพื่อขอเงินคืน`,
    }),
    sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: `ต้องตรวจสอบ: รับเงินแล้วแต่สินค้าไม่พอ (คำสั่งซื้อเลขที่ ${order.id})`,
      text: `${details}\n\nเติมสต็อกแล้วให้ผู้ซื้อส่งสลิปเดิมอีกครั้ง หรือคืนเงินให้ผู้ซื้อ ถ้าคืนเงินให้ยกเลิกคำสั่งซื้อก่อน เพื่อไม่ให้ใช้สลิปเดิมได้อีก`,
    }),
  ]);
}

/** Waits for the emails. The payment is already saved, so a failed one is only logged. */
async function sendAlerts(alerts: Promise<unknown>[]) {
  for (const result of await Promise.allSettled(alerts)) {
    if (result.status === "rejected") console.error(result.reason);
  }
}

async function alertIfLowStock(productId: number, remaining: number) {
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

  let settled;
  try {
    settled = await settleOrder(
      order,
      paymentId,
      transRef,
      defaultAddress?.id
    );
  } catch (error) {
    if (!(error instanceof StockError)) throw error;
    return holdPayment(order, paymentId, transRef, error.message);
  }

  await sendAlerts([
    ...settled.stock.map(({ productId, remaining }) =>
      alertIfLowStock(productId, remaining)
    ),
    ...settled.orderItems.map(() => alertStoreToShip()),
  ]);

  return NextResponse.json({ message: "ชำระเงินเสร็จสิ้น" }, { status: 200 });
}, paymentErrorResponse);
