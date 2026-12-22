import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { WithdrawalStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

/**
 * Answers a pending request and updates the items it covers. Returns the
 * store's name, or null when the request was answered before.
 */
function settleRequest(
  requestId: number,
  approvedById: number,
  isApproval: boolean,
  message?: string
): Promise<string | null> {
  return prisma.$transaction(async (tx) => {
    // Only the first of two simultaneous answers finds it pending.
    const { count } = await tx.withdrawalRequest.updateMany({
      where: { id: requestId, statusId: WithdrawalStatusId.Pending },
      data: {
        statusId: isApproval
          ? WithdrawalStatusId.Approved
          : WithdrawalStatusId.Rejected,
        approvedById,
        approvedAt: new Date(),
        message: isApproval ? undefined : message,
      },
    });
    if (count === 0) return null;

    await tx.orderItem.updateMany({
      where: { withdrawalRequestId: requestId },
      data: isApproval
        ? { Already_withdrawn: WithdrawnState.Withdrawn }
        : {
            Already_withdrawn: WithdrawnState.NotWithdrawn,
            withdrawalRequestId: null,
          },
    });
    const { store } = await tx.withdrawalRequest.findUniqueOrThrow({
      where: { id: requestId },
      select: { store: { select: { name: true } } },
    });
    return store.name;
  });
}

// ?status=update approves the request, any other value rejects it
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const admin = await requireAdmin();
  const { message } = await request.json();
  const isApproval = request.nextUrl.searchParams.get("status") === "update";

  const storeName = await settleRequest(
    Number(id),
    admin.id,
    isApproval,
    message
  );
  if (storeName === null) {
    return NextResponse.json(
      { success: false, message: "คำขอนี้ถูกดำเนินการไปแล้ว" },
      { status: 400 }
    );
  }
  const action = isApproval ? "อนุมัติ" : "ยกเลิก";
  return NextResponse.json({
    success: true,
    message: `ทำการ${action}การเบิกเงินของร้านค้า ${storeName} เรียบร้อย\n        `,
  });
}, jsonError({ success: false, error: "Approval failed" }));
