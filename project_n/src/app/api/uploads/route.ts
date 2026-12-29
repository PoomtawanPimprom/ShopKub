import { NextResponse } from "next/server";
import { requireSelfOrAdmin, requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { PaymentStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { createRateLimiter } from "@/lib/rateLimit";
import {
  deleteStoredFile,
  isUploadFolder,
  parseUploadUrl,
  saveImage,
} from "@/lib/uploads/files";

// Next.js cuts off request bodies above 10 MB when there is a middleware.
const MAX_MEGABYTES = 8;
const MAX_UPLOADS = 100;
const UPLOAD_WINDOW_MS = 10 * 60 * 1000;

const uploadLimiter = createRateLimiter(MAX_UPLOADS, UPLOAD_WINDOW_MS);

const refuse = (status: number, message: string) =>
  NextResponse.json({ message }, { status });

// Form data: folder and the image (file). The file belongs to the logged-in user.
export const POST = withErrorHandler(async (request) => {
  const user = await requireUser();
  const tooLarge = () => refuse(413, `รูปต้องไม่เกิน ${MAX_MEGABYTES} MB`);
  const maxBytes = MAX_MEGABYTES * 1024 * 1024;
  // Before reading the body; the rest of the form is far below 100 kB.
  if (Number(request.headers.get("content-length")) > maxBytes + 100_000) {
    return tooLarge();
  }
  if (!uploadLimiter.allow(user.id)) {
    return refuse(429, "อัปโหลดรูปถี่เกินไป รอสักครู่แล้วลองใหม่");
  }

  const formData = await request.formData();
  const folder = formData.get("folder");
  const file = formData.get("file");
  if (!isUploadFolder(folder) || !(file instanceof File)) {
    return refuse(400, "ข้อมูลรูปไม่ครบ");
  }
  if (file.size > maxBytes) return tooLarge();

  const data = Buffer.from(await file.arrayBuffer());
  const url = await saveImage(folder, user.id, data);
  if (!url) return refuse(400, "ใช้ได้เฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF");
  return NextResponse.json({ url }, { status: 201 });
}, jsonError({ message: "อัปโหลดรูปไม่สำเร็จ ลองใหม่อีกครั้ง" }));

/** A slip whose transfer was accepted is the proof of payment. */
const isAcceptedSlip = async (url: string) =>
  (await prisma.payment.count({
    where: {
      moneySlip: url,
      OR: [
        { slipRef: { not: null } },
        { paymentStatusId: PaymentStatusId.Paid },
      ],
    },
  })) > 0;

// Body: url of an image uploaded above
export const DELETE = withErrorHandler(async (request) => {
  await requireUser();
  const { url } = await request.json();
  const file = parseUploadUrl(url);
  if (!file) return refuse(400, "ไม่พบรูปนี้");
  await requireSelfOrAdmin(file.ownerId);

  if (file.folder === "slip" && (await isAcceptedSlip(url))) {
    return refuse(409, "ลบสลิปที่ใช้จ่ายเงินแล้วไม่ได้");
  }
  await deleteStoredFile(file);
  return NextResponse.json({ message: "ลบรูปแล้ว" });
}, jsonError({ message: "ลบรูปไม่สำเร็จ" }));
