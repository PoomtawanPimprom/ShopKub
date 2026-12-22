import { NextResponse } from "next/server";
import { requireSelfOrAdmin, requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

const notFound = () =>
  NextResponse.json(
    { success: false, message: "ไม่พบข้อมูล" },
    { status: 404 }
  );

// Moves the "default" flag from one book bank (id) to another (new_id)
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  await requireUser();
  const { new_id } = await request.json();

  const currentDefault = await prisma.withdrawalBookBank.findFirst({
    where: { id: Number(id) },
  });
  if (!currentDefault) return notFound();
  await requireSelfOrAdmin(currentDefault.userId);

  const newDefault = await prisma.withdrawalBookBank.findFirst({
    where: { id: Number(new_id), userId: currentDefault.userId },
  });
  if (!newDefault) return notFound();

  await prisma.withdrawalBookBank.update({
    where: { id: currentDefault.id },
    data: { default: false },
  });
  await prisma.withdrawalBookBank.update({
    where: { id: newDefault.id },
    data: { default: true },
  });

  return NextResponse.json({
    success: true,
    message: "อัพเดทสถานะเสร็จสิ้น",
  });
}, jsonError({ success: false, error: "Approval failed" }));
