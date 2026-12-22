import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const user = await requireUser();
  const { accountNumber, accountName, bankName, bookBankTypeId, Default } =
    await request.json();

  await prisma.withdrawalBookBank.create({
    data: {
      accountName,
      accountNumber,
      bankName,
      userId: user.id,
      bookBankTypeId,
      default: Default || false,
    },
  });
  return NextResponse.json({
    success: true,
    message: "บันทึกข้อมูลธนาคารเรียบร้อย",
  });
}, jsonError({ success: false, error: "Create failed" }));
