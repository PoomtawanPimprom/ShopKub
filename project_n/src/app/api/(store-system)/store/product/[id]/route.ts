import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Products of a store (id = storeId)
export const GET = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search");

  const products = await prisma.product.findMany({
    where: {
      storeID: Number(id),
      deletedAt: null,
      ...(search && { name: { contains: search } }),
    },
    orderBy: {
      createdAt: searchParams.get("sortDate") === "asc" ? "asc" : "desc",
    },
  });
  return NextResponse.json(products);
});
