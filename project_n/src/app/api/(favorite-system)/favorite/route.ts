import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const { id: userId } = await requireUser();
  const { productId } = await request.json();
  const favorite = await prisma.favorite.create({
    data: { userId, productId },
  });
  return NextResponse.json(favorite);
});
