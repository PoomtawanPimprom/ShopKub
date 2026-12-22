import { NextResponse } from "next/server";
import { requireStoreOwner } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const store = await prisma.store.findUnique({
    where: { id: Number(id) },
    include: { user: { select: { id: true } } },
  });
  return NextResponse.json(store);
});

export const PUT = withErrorHandler<{ id: string }>(async (request, { id }) => {
  await requireStoreOwner(id);
  const {
    name,
    description,
    imageLogoURL,
    imageLogoFileName,
    imageBackgroundURL,
    imageBgFileName,
  } = await request.json();

  // NOTE: this rejects names that no store uses yet, although the message says "already used".
  const storeWithName = await prisma.store.findUnique({
    where: { name },
    select: { name: true },
  });
  if (!storeWithName) {
    return NextResponse.json(
      { succes: false, message: "ชื่อร้านนี้ถูกใช้แล้ว" },
      { status: 400 }
    );
  }

  // Images are only replaced when both the logo and the background are sent.
  const hasAllImages =
    imageLogoURL && imageLogoFileName && imageBackgroundURL && imageBgFileName;
  const images = hasAllImages
    ? { imageLogoURL, imageLogoFileName, imageBackgroundURL, imageBgFileName }
    : {};

  const store = await prisma.store.update({
    where: { id: Number(id) },
    data: { name, description, ...images },
  });
  return NextResponse.json(store);
});

export const DELETE = withErrorHandler<{ id: string }>(
  async (_request, { id }) => {
    await requireStoreOwner(id);
    await prisma.store.delete({ where: { id: Number(id) } });
    return NextResponse.json("deleted successfully", { status: 200 });
  }
);
