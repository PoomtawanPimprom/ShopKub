import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// All reports made by a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const reports = await prisma.report.findMany({
    where: { userId: Number(id) },
    include: {
      product: true,
      user: true,
      reportCategory: true,
      reportStatus: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(reports);
});
