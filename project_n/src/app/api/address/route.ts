import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import { AddressStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { clearDefaultAddresses, toAddressData } from "./addressData";

export const POST = withErrorHandler(
  async (request) => {
    const { id: userId } = await requireUser();
    const body = await request.json();
    const { addressStatusId } = body;

    if (addressStatusId === AddressStatusId.Default) {
      await clearDefaultAddresses({ userId });
    }
    const address = await prisma.userAddress.create({
      data: { ...toAddressData(body), userId },
    });

    return NextResponse.json(address);
  },
  (error) => {
    console.error(error);
    return new NextResponse("Internal server error", { status: 500 });
  }
);
