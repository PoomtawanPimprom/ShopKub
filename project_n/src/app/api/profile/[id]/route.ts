import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { toUserData } from "../userData";

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const userId = Number(id);
  if (isNaN(userId)) {
    return new NextResponse("Invalid user ID", { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return new NextResponse("User not found", { status: 404 });
  }
  return NextResponse.json(user, { status: 200 });
});

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const user = await prisma.user.update({
    where: { id: Number(id) },
    data: toUserData(await request.json()),
  });
  return NextResponse.json(user);
});

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await prisma.user.delete({ where: { id: Number(id) } });
    return new NextResponse("User delete successfully", { status: 201 });
  }
);
