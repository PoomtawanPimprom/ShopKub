import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler(async () => {
  const categories = await prisma.reportCategory.findMany();
  return NextResponse.json(categories);
});
