import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler(async () => {
  const statuses = await prisma.storeStatus.findMany();
  return NextResponse.json(statuses);
});

export const POST = withErrorHandler(async (request) => {
  const { name } = await request.json();
  const status = await prisma.storeStatus.create({ data: { name } });
  return NextResponse.json(status);
});
