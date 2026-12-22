import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const { comment, images, userId, productId } = await request.json();
  if (!comment || !images || !userId || !productId) {
    return NextResponse.json({ message: "not complete" }, { status: 400 });
  }

  const review = await prisma.review.create({
    data: { comment, images, userId, productId },
  });
  return NextResponse.json(review, { status: 200 });
});
