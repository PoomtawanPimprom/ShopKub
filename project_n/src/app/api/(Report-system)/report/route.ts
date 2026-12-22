import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireAdmin, requireUser } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// New reports start as "sent"; only an admin moves them on.
const REPORT_SENT_STATUS_ID = 1;

export const GET = withErrorHandler(async (request) => {
  await requireAdmin();
  const { searchParams } = request.nextUrl;
  const productId = searchParams.get("search");
  const categoryId = searchParams.get("sortReportCate");

  const conditions: Prisma.ReportWhereInput[] = [];
  if (productId) {
    conditions.push({ product: { id: Number(productId) } });
  }
  if (categoryId) {
    conditions.push({ reportCategory: { id: Number(categoryId) } });
  }

  const reports = await prisma.report.findMany({
    where: { AND: conditions },
    include: {
      user: { select: { id: true, name: true } },
      reportCategory: true,
      product: true,
    },
    orderBy: {
      createdAt: searchParams.get("sortDate") === "asc" ? "asc" : "desc",
    },
  });
  return NextResponse.json(reports);
});

export const POST = withErrorHandler(async (request) => {
  const { id: userId } = await requireUser();
  const { comment, productId, reportCategoryId } = await request.json();
  const report = await prisma.report.create({
    data: {
      comment,
      userId,
      productId,
      reportCategoryId,
      reportStatusId: REPORT_SENT_STATUS_ID,
    },
  });
  return NextResponse.json(report, { status: 200 });
});
