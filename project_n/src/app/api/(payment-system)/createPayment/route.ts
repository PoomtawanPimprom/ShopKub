import { NextResponse } from "next/server";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { AddressStatusId, PaymentStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const { orderId, amount, moneySlip } = await request.json();

  const order = await prisma.orderItem.findFirst({
    select: { orderDetail: { select: { userId: true } } },
    where: { orderDetailId: orderId },
  });
  const defaultAddress = await prisma.userAddress.findFirst({
    where: {
      userId: order?.orderDetail?.userId,
      addressStatusId: AddressStatusId.Default,
    },
  });
  if (defaultAddress === null) {
    throw new Error("โปรดเลือกที่ต้องการจัดส่งสินค้า");
  }

  await prisma.orderDetail.update({
    where: { id: orderId },
    data: { total: amount },
  });
  const payment = await prisma.payment.create({
    data: { paymentStatusId: PaymentStatusId.Unpaid, moneySlip },
  });

  return NextResponse.json({ payment }, { status: 200 });
}, jsonError((message) => ({ message })));
