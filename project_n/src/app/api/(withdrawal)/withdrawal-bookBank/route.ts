import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

const createFailed = jsonError({ success: false, error: "Create failed" });

export async function POST(request: NextRequest) {
  const {
    accountNumber,
    accountName,
    bankName,
    userId,
    bookBankTypeId,
    Default,
  } = await request.json();

  try {
    await prisma.withdrawalBookBank.create({
      data: {
        accountName,
        accountNumber,
        bankName,
        userId,
        bookBankTypeId,
        default: Default || false,
      },
    });
    return NextResponse.json({
      success: true,
      message: "บันทึกข้อมูลธนาคารเรียบร้อย",
    });
  } catch (error) {
    return createFailed(error);
  }
}
