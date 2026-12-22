import { NextResponse } from "next/server";
import { getErrorMessage, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const PUT = withErrorHandler<{ id: string }>(
  async (request, { id }) => {
    const body = await request.json();
    await prisma.user.update({
      data: { roleId: Number(body.roleId) },
      where: { id: Number(id) },
    });
    return NextResponse.json({ message: "update successful" });
  },
  (error) => {
    console.error(error);
    // NOTE: failures are answered with status 200.
    return NextResponse.json({ message: getErrorMessage(error) });
  }
);
