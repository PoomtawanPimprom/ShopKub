import { NextResponse } from "next/server";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Whether a user owns a store (id = userId)
export const GET = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await requireSelfOrAdmin(id);
    const store = await prisma.store.findFirst({
      where: { userId: Number(id) },
    });
    return NextResponse.json(
      store === null ? { status: false } : { status: true, store },
      { status: 200 }
    );
  },
  jsonError((message) => ({ message }))
);
