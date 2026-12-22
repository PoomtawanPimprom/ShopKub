import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

export const POST = withErrorHandler(async (request) => {
  const { id: userId } = await requireUser();
  const {
    name,
    description,
    imageLogoURL,
    imageLogoFileName,
    imageBackgroundURL,
    imageBgFileName,
  } = await request.json();

  const storeWithSameName = await prisma.store.findFirst({ where: { name } });
  if (storeWithSameName) {
    return NextResponse.json(
      { success: false, message: "ชื่อร้านค้าถูกใช้งานแล้ว" },
      { status: 400 }
    );
  }

  await prisma.store.create({
    data: {
      name,
      description,
      userId,
      imageLogoURL,
      imageLogoFileName,
      imageBackgroundURL,
      imageBgFileName,
    },
  });
  await prisma.user.update({
    where: { id: userId },
    data: { saler: true },
  });

  return NextResponse.json(
    { success: true, message: "สร้างร้านค้าเสร็จสิ้น" },
    { status: 200 }
  );
}, jsonError((message) => ({ success: false, message })));
