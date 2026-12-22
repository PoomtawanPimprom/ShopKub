import { NextResponse } from "next/server";
import { describeRequestError } from "@/lib/api/requestError";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";
import { toUserData } from "./userData";

export async function GET() {
  const users = await prisma.user.findMany();
  return NextResponse.json(users);
}

export const POST = withErrorHandler(
  async (request) => {
    const userData = toUserData(await request.json());
    // The display name starts out as the username.
    await prisma.user.create({
      data: { ...userData, name: userData.username },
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
