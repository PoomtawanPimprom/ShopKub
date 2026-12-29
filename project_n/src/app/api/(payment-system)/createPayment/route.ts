import { NextResponse } from "next/server";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import {
  AddressStatusId,
  OrderStatusId,
  PaymentStatusId,
} from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { getAmountDue, requireOpenOrder } from "../order";

export const POST = withErrorHandler(async (request) => {
  const { orderId, moneySlip } = await request.json();
  const order = await requireOpenOrder(orderId);

  const defaultAddress = await prisma.userAddress.findFirst({
    where: {
      userId: order.userId,
      addressStatusId: AddressStatusId.Default,
    },
  });
  if (defaultAddress === null) {
    throw new Error("โปรดเลือกที่ต้องการจัดส่งสินค้า");
  }

  // A new attempt reuses the order's payment: it may hold the reference of a
  // slip that was already transferred (see holdPayment in checkPayment).
  const payment = order.paymentId
    ? await prisma.payment.update({
        where: { id: order.paymentId, paymentStatusId: PaymentStatusId.Unpaid },
        data: { moneySlip },
      })
    : await prisma.payment.create({
        data: { paymentStatusId: PaymentStatusId.Unpaid, moneySlip },
      });
  // Links the payment, so that checkPayment can only settle it for this order.
  await prisma.orderDetail.update({
    where: { id: order.id, orderStatusId: OrderStatusId.InProgress },
    data: { total: getAmountDue(order), paymentId: payment.id },
  });

  return NextResponse.json({ payment }, { status: 200 });
}, jsonError((message) => ({ message })));
