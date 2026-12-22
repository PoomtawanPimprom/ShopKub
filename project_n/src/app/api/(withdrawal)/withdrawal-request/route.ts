import { NextResponse } from "next/server";
import { requireAdmin, requireStoreOwner } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { WithdrawalStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { MIN_WITHDRAWAL, getStoreBalance } from "../withdrawable";

const requestFailed = jsonError({ success: false, error: "Create failed" });

const rejectWith = (message: string) =>
  NextResponse.json({ success: false, message }, { status: 400 });

export const POST = withErrorHandler(async (request) => {
  const body = await request.json();
  const storeId = Number(body.storeId);
  await requireStoreOwner(storeId);

  // The money may only go to an account of the store's owner.
  const bookBank = await prisma.withdrawalBookBank.findFirst({
    where: { id: Number(body.bookBankId), delete: false },
  });
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { userId: true },
  });
  if (!bookBank || bookBank.userId !== store?.userId) {
    return rejectWith("ไม่พบข้อมูล");
  }

  const { withdrawable, orderItemIds } = await getStoreBalance(storeId);
  if (withdrawable < MIN_WITHDRAWAL) {
    return rejectWith(
      "ไม่สามารถเบิกเงินได้ เนื่องจากยอดเงินต้องไม่น้อยกว่า 1,000 บาท"
    );
  }

  await prisma.$transaction(async (tx) => {
    // Fails when another request took some of the items in the meantime.
    const claimed = await tx.orderItem.updateMany({
      data: { Already_withdrawn: WithdrawnState.Requested },
      where: {
        id: { in: orderItemIds },
        Already_withdrawn: WithdrawnState.NotWithdrawn,
      },
    });
    if (claimed.count !== orderItemIds.length) {
      throw new Error("The balance changed during the request");
    }
    await tx.orderItem.updateMany({
      data: { Already_withdrawn: WithdrawnState.Requested },
      where: {
        storeId,
        Already_withdrawn: { not: WithdrawnState.Withdrawn },
      },
    });
    await tx.withdrawalRequest.create({
      data: {
        storeId,
        amount: withdrawable,
        bookBankId: bookBank.id,
        statusId: WithdrawalStatusId.Pending,
      },
    });
  });
  return NextResponse.json({
    success: true,
    message: "ทำการเบิกเสร็จสิ้น รอแอดมินอนุมัติ",
  });
}, requestFailed);

// Requests still waiting for an admin
export const GET = withErrorHandler(async () => {
  await requireAdmin();
  const data = await prisma.withdrawalRequest.findMany({
    where: { approvedById: null, approvedAt: null },
    include: { bookBank: true },
  });
  return NextResponse.json({ success: true, data });
}, requestFailed);
