"use server"

import { requireUser } from "@/lib/api/auth";
import { AddressStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { revalidatePath } from "next/cache";

/** Makes the chosen address the user's default, in place of the current one. */
export async function UpdateAddressAction(formdata: FormData) {
    const { id: userId } = await requireUser();
    const newAddressId = Number(formdata.get('address'));
    await prisma.$transaction(async (tx) => {
        await tx.userAddress.updateMany({
            where: { userId, addressStatusId: AddressStatusId.Default },
            data: { addressStatusId: AddressStatusId.Normal },
        });
        await tx.userAddress.update({
            where: { userId, id: newAddressId },
            data: { addressStatusId: AddressStatusId.Default },
        });
    });
    revalidatePath(`/payment`)
}
