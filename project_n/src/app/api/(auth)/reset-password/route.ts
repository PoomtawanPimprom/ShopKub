import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const { token, newPassword } = await request.json();

  const user = await prisma.user.findUnique({
    where: { resetToken: token },
    select: { id: true, resetTokenExp: true },
  });
  if (!user?.resetTokenExp || user.resetTokenExp < new Date()) {
    return NextResponse.json(
      { error: "ตรวจไม่พบ token หรือ token หมดอายุ" },
      { status: 400 }
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await hash(newPassword, 10),
      resetToken: null,
      resetTokenExp: null,
    },
  });

  return NextResponse.json({ message: "Password updated successfully" });
}, jsonError({ error: "Internal server error" }));
