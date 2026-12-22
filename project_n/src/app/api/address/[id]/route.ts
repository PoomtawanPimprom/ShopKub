import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import { AddressStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { clearDefaultAddresses, toAddressData } from "../addressData";

function deleteErrorResponse(error: unknown) {
  console.error(error);
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return new NextResponse("Internal server error", { status: 500 });
  }

  switch (error.code) {
    case "P2025": // Record not found
      return new NextResponse("Address not found", { status: 404 });
    case "P2003": // Foreign key constraint violation
      return new NextResponse(
        "Cannot delete address: It is referenced by other records.",
        { status: 409 }
      );
    default:
      return new NextResponse(`Database error: ${error.message}`, {
        status: 500,
      });
  }
}

// Addresses of a user (id = userId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const addresses = await prisma.userAddress.findMany({
    where: { userId: Number(id) },
  });
  return NextResponse.json(addresses);
}, rethrowAs("Failed to fetch user address"));

// id = addressId
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const addressId = Number(id);
  const body = await request.json();
  const { addressStatusId } = body;

  if (addressStatusId === AddressStatusId.Default) {
    // NOTE: not limited to the owner of this address, so it affects every user.
    await clearDefaultAddresses({ id: { not: addressId } });
  }
  const address = await prisma.userAddress.update({
    where: { id: addressId },
    data: toAddressData(body),
  });
  return NextResponse.json(address);
});

// id = addressId
export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await prisma.userAddress.delete({ where: { id: Number(id) } });
    return new NextResponse("Address delete successfully", { status: 200 });
  },
  deleteErrorResponse
);
