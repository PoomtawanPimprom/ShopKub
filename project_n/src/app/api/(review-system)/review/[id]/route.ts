import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const review = await prisma.review.delete({ where: { id: Number(id) } });
    return NextResponse.json(review, { status: 200 });
  }
);
