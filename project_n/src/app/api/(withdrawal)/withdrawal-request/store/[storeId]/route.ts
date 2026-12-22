import { NextResponse } from "next/server";
import { requireStoreOwner } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Withdrawal history of a store
export const GET = withErrorHandler<{ storeId: string }>(
  async (_request, { storeId }) => {
    await requireStoreOwner(storeId);
    const history = await prisma.withdrawalRequest.findMany({
      where: { storeId: Number(storeId) },
      omit: { id: true },
      include: {
        status: true,
        bookBank: true,
        approvedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: history });
  },
  jsonError({ success: false, error: "Fetch failed" })
);
