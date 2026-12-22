import { NextRequest, NextResponse } from "next/server";
import { jsonError, type RouteContext } from "@/lib/api/routeHandler";
import { WithdrawalStatusId, WithdrawnState } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const approvalFailed = jsonError({ success: false, error: "Approval failed" });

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
export async function PUT(
  request: NextRequest,
  { params }: RouteContext<{ id: string }>
) {
  const requestId = Number((await params).id);
  const { approvedById, message } = await request.json();
  const isApproval = request.nextUrl.searchParams.get("status") === "update";

  try {
    const resultMessage = isApproval
      ? await approveRequest(requestId, approvedById)
      : await rejectRequest(requestId, approvedById, message);
    return NextResponse.json({ success: true, message: resultMessage });
  } catch (error) {
    return approvalFailed(error);
  }
}
