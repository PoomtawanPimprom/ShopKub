import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireSelfOrAdmin } from "@/lib/api/auth";
import { rethrowAs, withErrorHandler } from "@/lib/api/routeHandler";
import { AddressStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { clearDefaultAddresses, toAddressData } from "../addressData";

/** Checks that the address belongs to the logged-in user (or that they are an admin). */
async function requireAddressOwner(addressId: number) {
  const address = await prisma.userAddress.findUnique({
    where: { id: addressId },
    select: { userId: true },
  });
  await requireSelfOrAdmin(address?.userId);
  return address;
}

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
  await requireSelfOrAdmin(id);
  const addresses = await prisma.userAddress.findMany({
    where: { userId: Number(id) },
  });
  return NextResponse.json(addresses);
}, rethrowAs("Failed to fetch user address"));

// id = addressId
export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  const addressId = Number(id);
  const target = await requireAddressOwner(addressId);
  const body = await request.json();
  const { addressStatusId } = body;

  if (target && addressStatusId === AddressStatusId.Default) {
    await clearDefaultAddresses({
      userId: target.userId,
      id: { not: addressId },
    });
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
    const addressId = Number(id);
    await requireAddressOwner(addressId);
    await prisma.userAddress.delete({ where: { id: addressId } });
    return new NextResponse("Address delete successfully", { status: 200 });
  },
  deleteErrorResponse
);
