import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { WithdrawalStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const storeSummary = { store: { select: { id: true, name: true } } } as const;

async function approveRequest(requestId: number, approvedById: number) {
  const { store } = await prisma.withdrawalRequest.update({
    select: storeSummary,
    where: { id: requestId },
    data: {
      statusId: WithdrawalStatusId.Approved,
      approvedById,
      approvedAt: new Date(),
    },
  });
  await prisma.orderItem.updateMany({
    data: { Already_withdrawn: WithdrawnState.Withdrawn },
    where: { storeId: store.id },
  });
  return `ทำการอนุมัติการเบิกเงินของร้านค้า ${store.name} เรียบร้อย\n        `;
}

async function rejectRequest(
  requestId: number,
  approvedById: number,
  message?: string
) {
  const { store } = await prisma.withdrawalRequest.update({
    select: storeSummary,
    where: { id: requestId },
    data: {
      statusId: WithdrawalStatusId.Rejected,
      approvedById,
      approvedAt: new Date(),
      message,
    },
  });
  await prisma.orderItem.updateMany({
    data: { Already_withdrawn: WithdrawnState.NotWithdrawn },
    where: { storeId: store.id, Already_withdrawn: WithdrawnState.Requested },
  });
  return `ทำการยกเลิกการเบิกเงินของร้านค้า ${store.name} เรียบร้อย\n        `;
}

// ?status=update approves the request, any other value rejects it
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const admin = await requireAdmin();
  const { message } = await request.json();
  const isApproval = request.nextUrl.searchParams.get("status") === "update";

  const resultMessage = isApproval
    ? await approveRequest(Number(id), admin.id)
    : await rejectRequest(Number(id), admin.id, message);
  return NextResponse.json({ success: true, message: resultMessage });
}, jsonError({ success: false, error: "Approval failed" }));
