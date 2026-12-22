import { NextRequest, NextResponse } from "next/server";
import { jsonError, type RouteContext } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

const updateFailed = jsonError({ success: false, error: "Approval failed" });

// Moves the "default" flag from one book bank (id) to another (new_id)
export async function PUT(
  request: NextRequest,
  { params }: RouteContext<{ id: string }>
) {
  const { id } = await params;
  const { new_id } = await request.json();

  try {
    const currentDefault = await prisma.withdrawalBookBank.findFirst({
      where: { id: Number(id) },
    });
    if (!currentDefault) {
      return NextResponse.json(
        { success: false, message: "ไม่พบข้อมูล" },
        { status: 404 }
      );
    }

    await prisma.withdrawalBookBank.update({
      where: { id: currentDefault.id },
      data: { default: false },
    });
    await prisma.withdrawalBookBank.update({
      where: { id: new_id },
      data: { default: true },
    });

    return NextResponse.json({
      success: true,
      message: "อัพเดทสถานะเสร็จสิ้น",
    });
  } catch (error) {
    return updateFailed(error);
  }
}
