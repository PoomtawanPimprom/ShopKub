import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const { id: userId } = await requireUser();
  const { comment, images, productId } = await request.json();
  if (!comment || !images || !productId) {
    return NextResponse.json({ message: "not complete" }, { status: 400 });
  }

  const review = await prisma.review.create({
    data: { comment, images, userId, productId },
  });
  return NextResponse.json(review, { status: 200 });
});
