import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const reviewId = Number(id);
    const target = await prisma.review.findUnique({
      where: { id: reviewId },
      select: { userId: true },
    });
    await requireSelfOrAdmin(target?.userId);

    const review = await prisma.review.delete({ where: { id: reviewId } });
    return NextResponse.json(review, { status: 200 });
  }
);
