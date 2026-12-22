import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler(async () => {
  await requireAdmin();
  const statuses = await prisma.storeStatus.findMany();
  return NextResponse.json(statuses);
});

export const POST = withErrorHandler(async (request) => {
  await requireAdmin();
  const { name } = await request.json();
  const status = await prisma.storeStatus.create({ data: { name } });
  return NextResponse.json(status);
});
