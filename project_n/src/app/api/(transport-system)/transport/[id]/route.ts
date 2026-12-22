import { NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await prisma.transport.delete({ where: { id: Number(id) } });
    return NextResponse.json(
      { message: "delete transport successfuly" },
      { status: 200 }
    );
  }
);
