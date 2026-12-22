import { NextResponse } from "next/server";
import { requireAdmin, requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { getRoleId, requireRoleManager, requireSelf } from "../access";
import { publicUserSelect, toProfileData } from "../userData";

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const userId = Number(id);
  if (isNaN(userId)) {
    return new NextResponse("Invalid user ID", { status: 400 });
  }
  await requireSelfOrAdmin(userId);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });
  if (!user) {
    return new NextResponse("User not found", { status: 404 });
  }
  return NextResponse.json(user, { status: 200 });
});

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const userId = Number(id);
  // Not open to admins: whoever sets the email can reset the password.
  await requireSelf(userId);
  const user = await prisma.user.update({
    where: { id: userId },
    data: toProfileData(await request.json()),
    select: publicUserSelect,
  });
  return NextResponse.json(user);
});

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const userId = Number(id);
    requireRoleManager(await requireAdmin(), await getRoleId(userId));
    await prisma.user.delete({ where: { id: userId } });
    return new NextResponse("User delete successfully", { status: 201 });
  }
);
