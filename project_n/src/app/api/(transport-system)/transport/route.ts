import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler(async () => {
  const transports = await prisma.transport.findMany();
  return NextResponse.json(transports, { status: 200 });
});

export const POST = withErrorHandler(async (request) => {
  await requireAdmin();
  const { providerName, transportPrice } = await request.json();
  await prisma.transport.create({
    data: { providerName, transportPrice: Number(transportPrice) },
  });
  return NextResponse.json(
    { message: "create transport successfully" },
    { status: 200 }
  );
});
