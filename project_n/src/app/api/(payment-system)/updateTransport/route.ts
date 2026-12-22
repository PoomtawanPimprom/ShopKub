import { NextResponse } from "next/server";
import { requireStoreOwner } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { OrderItemStatusId } from "@/lib/constants";
import { sendMail } from "@/lib/mailer";
import prisma from "@/lib/prisma/db";

function sendShippedEmail(productName: string, userEmail: string) {
  return sendMail({
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: `สินค้าชื่อ "${productName}" ได้ถูกจัดส่งแล้ว`,
    text: `สินค้าชื่อ "${productName}" ทางร้านได้รับสินค้าเรียบร้อยแล้วนะ รอรับสินค้าได้เลย`,
  });
}

export const PUT = withErrorHandler(async (request) => {
  const orderItemId = Number((await request.json()).orderItemId);
  const storedItem = orderItemId
    ? await prisma.orderItem.findUnique({
        where: { id: orderItemId },
        select: { product: { select: { storeID: true } } },
      })
    : null;
  await requireStoreOwner(storedItem?.product.storeID);

  // Only paid items: a shipped item counts towards the store's withdrawals.
  const orderItem = await prisma.orderItem.update({
    where: { id: orderItemId, orderItemStatusId: OrderItemStatusId.ToShip },
    data: { orderItemStatusId: OrderItemStatusId.Received },
    select: {
      id: true,
      product: { select: { name: true } },
      orderDetail: { select: { user: { select: { email: true } } } },
    },
  });

  // Not awaited: the response does not wait for the email.
  sendShippedEmail(orderItem.product.name, orderItem.orderDetail?.user?.email!);

  return NextResponse.json(
    { message: "update order status done!" },
    { status: 200 }
  );
});
