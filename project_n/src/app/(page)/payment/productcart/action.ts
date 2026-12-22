"use server"

import { requireOpenOrder } from "@/app/api/(payment-system)/order";
import { OrderStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { revalidatePath } from "next/cache";

type updatype = {
    orderDetailId: string
}

export async function UpdateTransprotAction({ orderDetailId  }: updatype, formdata: FormData) {
    const transportId = formdata.get('transportId');
    const order = await requireOpenOrder(orderDetailId);
    await prisma.orderDetail.update({
        where:{id: order.id, orderStatusId: OrderStatusId.InProgress},
        data:{transportId:Number(transportId)}
    })
    revalidatePath(`/payment`)
    return
}

