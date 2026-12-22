"use server"

import { requireUser } from "@/lib/api/auth";
import prisma from "@/lib/prisma/db";
import { revalidatePath } from "next/cache";

type updatype = {
    defalutAddressId?: number
}

export async function UpdateAddressAction({ defalutAddressId }: updatype, formdata: FormData) {
    const { id: userId } = await requireUser();
    const newAddressId = formdata.get('address');
    //in case doesn't have defalutAddressId
    if (!defalutAddressId) {
        await prisma.userAddress.update({
            where: { userId, id: Number(newAddressId) },
            data: {
                addressStatusId: 2,
            }
        })
    }
    //in case have defalutAddressId
    else{
        await prisma.userAddress.update({
            where:{userId, id:Number(defalutAddressId)},
            data:{
                addressStatusId:1
            }
        })
        await prisma.userAddress.update({
            where:{userId, id:Number(newAddressId)},
            data:{
                addressStatusId:1
            }
        })
    }
    revalidatePath(`/payment`)
    return
}

