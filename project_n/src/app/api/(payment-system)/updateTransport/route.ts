import { NextRequest, NextResponse } from "next/server";
import { textError } from "@/lib/api/routeHandler";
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

export async function PUT(request: NextRequest) {
  const { orderItemId } = await request.json();
  try {
    const orderItem = await prisma.orderItem.update({
      where: { id: orderItemId },
      data: { orderItemStatusId: OrderItemStatusId.Received },
      select: {
        id: true,
        product: { select: { name: true } },
        orderDetail: { select: { user: { select: { email: true } } } },
      },
    });

    // Not awaited: the response does not wait for the email.
    sendShippedEmail(
      orderItem.product.name,
      orderItem.orderDetail?.user?.email!
    );

    return NextResponse.json(
      { message: "update order status done!" },
      { status: 200 }
    );
  } catch (error) {
    return textError(error);
  }
}
