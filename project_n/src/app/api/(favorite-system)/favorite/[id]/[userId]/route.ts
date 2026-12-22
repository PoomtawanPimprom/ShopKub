import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// A user's favorite entry for one product (id = productId)
export const GET = withErrorHandler<{ id: string; userId: string }>(
  async (_request, { id, userId }) => {
    await requireSelfOrAdmin(userId);
    const favorite = await prisma.favorite.findFirst({
      where: { userId: Number(userId), productId: Number(id) },
    });
    return NextResponse.json(favorite, { status: 200 });
  }
);
