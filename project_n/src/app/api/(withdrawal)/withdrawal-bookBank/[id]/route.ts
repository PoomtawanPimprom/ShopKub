import { NextRequest, NextResponse } from "next/server";
import {
  jsonError,
  withErrorHandler,
  type RouteContext,
} from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Same message for every method; clients may depend on it.
const requestFailed = jsonError({ success: false, error: "Approval failed" });

// Book banks of a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const bookBank = await prisma.withdrawalBookBank.findMany({
    where: { userId: Number(id), delete: false },
    omit: { delete: true },
  });
  return NextResponse.json({ success: true, bookBank });
}, requestFailed);

// id = bookBankId; empty fields keep their current value
export async function PUT(
  request: NextRequest,
  { params }: RouteContext<{ id: string }>
) {
  const id = Number((await params).id);
  const { accountNumber, accountName, bankName, bookBankTypeId } =
    await request.json();

  try {
    const bookBank = await prisma.withdrawalBookBank.findFirst({
      where: { id },
    });
    if (!bookBank) {
      return NextResponse.json(
        { success: false, message: "ไม่พบข้อมูล" },
        { status: 404 }
      );
    }

    await prisma.withdrawalBookBank.update({
      where: { id },
      data: {
        accountNumber: accountNumber || bookBank.accountNumber,
        accountName: accountName || bookBank.accountName,
        bankName: bankName || bookBank.bankName,
        bookBankTypeId: bookBankTypeId || bookBank.bookBankTypeId,
      },
    });
    return NextResponse.json({ success: true, message: "อัพเดทสำเร็จ" });
  } catch (error) {
    return requestFailed(error);
  }
}

// Soft delete (id = bookBankId)
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await prisma.withdrawalBookBank.update({
      where: { id: Number(id) },
      data: { delete: true },
    });
    return NextResponse.json({
      success: true,
      message: "ลบข้อมูลสมุดบัญชีเสร็จสิ้น",
    });
  },
  requestFailed
);
