import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { textError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// All favorites of a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  await requireSelfOrAdmin(id);
  const favorites = await prisma.favorite.findMany({
    where: { userId: Number(id) },
    include: {
      product: {
        select: {
          name: true,
          image: true,
          price: true,
          store: { select: { name: true } },
        },
      },
    },
  });
  return NextResponse.json(favorites);
});

// id = favoriteId
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    const favoriteId = Number(id);
    const favorite = await prisma.favorite.findUnique({
      where: { id: favoriteId },
      select: { userId: true },
    });
    await requireSelfOrAdmin(favorite?.userId);

    await prisma.favorite.delete({ where: { id: favoriteId } });
    return NextResponse.json({ message: "ลบสำสิ้น" }, { status: 200 });
  },
  (error) => {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return new NextResponse("favoriteID not found", { status: 400 });
    }
    return textError(error);
  }
);
