import { NextRequest, NextResponse } from "next/server";
import { textError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler(async () => {
  const transports = await prisma.transport.findMany();
  return NextResponse.json(transports, { status: 200 });
});

export async function POST(request: NextRequest) {
  const { providerName, transportPrice } = await request.json();
  try {
    await prisma.transport.create({
      data: { providerName, transportPrice: Number(transportPrice) },
    });
    return NextResponse.json(
      { message: "create transport successfully" },
      { status: 200 }
    );
  } catch (error) {
    return textError(error);
  }
}
