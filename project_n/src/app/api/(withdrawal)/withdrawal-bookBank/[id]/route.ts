import { NextResponse } from "next/server";
import { requireSelfOrAdmin, requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Same message for every method; clients may depend on it.
const requestFailed = jsonError({ success: false, error: "Approval failed" });

// Book banks of a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  await requireSelfOrAdmin(id);
  const bookBank = await prisma.withdrawalBookBank.findMany({
    where: { userId: Number(id), delete: false },
    omit: { delete: true },
  });
  return NextResponse.json({ success: true, bookBank });
}, requestFailed);

// id = bookBankId; empty fields keep their current value
export const PUT = withErrorHandler<{ id: string }>(async (request, params) => {
  await requireUser();
  const id = Number(params.id);
  const { accountNumber, accountName, bankName, bookBankTypeId } =
    await request.json();

  const bookBank = await prisma.withdrawalBookBank.findFirst({
    where: { id },
  });
  if (!bookBank) {
    return NextResponse.json(
      { success: false, message: "ไม่พบข้อมูล" },
      { status: 404 }
    );
  }
  await requireSelfOrAdmin(bookBank.userId);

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
}, requestFailed);

// Soft delete (id = bookBankId)
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, params) => {
    const id = Number(params.id);
    const bookBank = id
      ? await prisma.withdrawalBookBank.findFirst({ where: { id } })
      : null;
    await requireSelfOrAdmin(bookBank?.userId);

    await prisma.withdrawalBookBank.update({
      where: { id },
      data: { delete: true },
    });
    return NextResponse.json({
      success: true,
      message: "ลบข้อมูลสมุดบัญชีเสร็จสิ้น",
    });
  },
  requestFailed
);
