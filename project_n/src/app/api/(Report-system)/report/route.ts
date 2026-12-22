import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler(async (request) => {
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
    include: { user: true, reportCategory: true, product: true },
    orderBy: {
      createdAt: searchParams.get("sortDate") === "asc" ? "asc" : "desc",
    },
  });
  return NextResponse.json(reports);
});

export const POST = withErrorHandler(async (request) => {
  const { comment, userId, productId, reportCategoryId, reportStatusId } =
    await request.json();
  const report = await prisma.report.create({
    data: { comment, userId, productId, reportCategoryId, reportStatusId },
  });
  return NextResponse.json(report, { status: 200 });
});
