import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api/auth";
import { getErrorMessage, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { getRoleId, requireRoleManager } from "../../access";

export const PUT = withErrorHandler<{ id: string }>(
  async (request, { id }) => {
    const admin = await requireAdmin();
    const userId = Number(id);
    const body = await request.json();
    const roleId = Number(body.roleId);
    requireRoleManager(admin, roleId, await getRoleId(userId));

    await prisma.user.update({
      data: { roleId },
      where: { id: userId },
    });
    return NextResponse.json({ message: "update successful" });
  },
  (error) => {
    console.error(error);
    // NOTE: failures are answered with status 200.
    return NextResponse.json({ message: getErrorMessage(error) });
  }
);
