import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { requireAdmin } from "@/lib/api/auth";
import { describeRequestError } from "@/lib/api/requestError";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { requireRoleManager } from "./access";
import { publicUserSelect, toUserData } from "./userData";

export const GET = withErrorHandler(async () => {
  await requireAdmin();
  const users = await prisma.user.findMany({ select: publicUserSelect });
  return NextResponse.json(users);
}, rethrowAs("Failed to fetch users"));

export const POST = withErrorHandler(
  async (request) => {
    const admin = await requireAdmin();
    const userData = toUserData(await request.json());
    requireRoleManager(admin, userData.roleId);
    // The display name starts out as the username.
    await prisma.user.create({
      data: {
        ...userData,
        name: userData.username,
        password: userData.password && (await hash(userData.password, 10)),
      },
    });
    return new NextResponse("User created successfully", { status: 201 });
  },
  (error) => {
    console.error(error);
    const { status, message } = describeRequestError(error, 404) ?? {
      status: 500,
      message: "Internal server error",
    };
    return new NextResponse(message, { status });
  }
);
