import { NextRequest, NextResponse } from "next/server";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { WithdrawalStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const requestFailed = jsonError({ success: false, error: "Create failed" });

export async function POST(request: NextRequest) {
  const { storeId, bookBankId, amount } = await request.json();

  try {
    await prisma.withdrawalRequest.create({
      data: {
        storeId,
        amount,
        bookBankId,
        statusId: WithdrawalStatusId.Pending,
      },
    });
    await prisma.orderItem.updateMany({
      data: { Already_withdrawn: WithdrawnState.Requested },
      where: {
        storeId,
        Already_withdrawn: { not: WithdrawnState.Withdrawn },
      },
    });
    return NextResponse.json({
      success: true,
      message: "ทำการเบิกเสร็จสิ้น รอแอดมินอนุมัติ",
    });
  } catch (error) {
    return requestFailed(error);
  }
}

// Requests still waiting for an admin
export const GET = withErrorHandler(async () => {
  const data = await prisma.withdrawalRequest.findMany({
    where: { approvedById: null, approvedAt: null },
    include: { bookBank: true },
  });
  return NextResponse.json({ success: true, data });
}, requestFailed);
