import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { requireSelf } from "../../profile/access";
import { publicUserSelect } from "../../profile/userData";

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const userId = Number(id);
  await requireSelf(userId);
  const { passwordCurrent, passwordNew } = await request.json();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true },
  });
  if (!user) {
    return new NextResponse("User not found", { status: 404 });
  }
  if (!bcrypt.compareSync(passwordCurrent, user.password!)) {
    return NextResponse.json(
      { error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { password: bcrypt.hashSync(passwordNew, 10) },
    select: publicUserSelect,
  });
  return NextResponse.json({
    message: "Password updated successfully",
    user: updatedUser,
  });
});
