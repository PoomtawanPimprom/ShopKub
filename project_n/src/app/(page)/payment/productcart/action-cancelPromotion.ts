"use server";

import { requireOpenOrder } from "@/app/api/(payment-system)/order";
import { OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { revalidatePath } from "next/cache";

type updatype = {
    orderDetailId: number;
};

export async function cancelDiscouteAction({ orderDetailId }: updatype) {
    const order = await requireOpenOrder(orderDetailId);
    await prisma.orderDetail.update({
        where: { id: order.id, orderStatusId: OrderStatusId.InProgress },
        data: { discountId: null},
    });

    revalidatePath(`/payment`);
    return { message: "ยกเลิกโค้ดส่วนลดสำเร็จ" };
}