import { NextResponse } from "next/server";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { generateResetToken } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";
import prisma from "@/lib/prisma/db";
import { createRateLimiter } from "@/lib/rateLimit";

const resetEmails = createRateLimiter(3, 15 * 60 * 1000);

function sendResetPasswordEmail(email: string, token: string) {
  return sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "รีเซ็ตรหัสผ่าน",
    html: `
        <p>คลิกที่ลิงก์ด้านล่างเพื่อรีเซ็ตรหัสผ่านของคุณ:</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}">
          รีเซ็ตรหัสผ่าน
        </a>
        <p>ลิงก์นี้จะหมดอายุใน 1 ชั่วโมง</p>
      `,
  });
}

export const POST = withErrorHandler(async (request) => {
  const { email } = await request.json();

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });
  if (!user) {
    return NextResponse.json(
      { error: "ไม่พบอีเมลที่ใช้งานอีเมลนี้" },
      { status: 404 }
    );
  }

  if (!resetEmails.allow(user.id)) {
    return NextResponse.json(
      { error: "ขอรีเซ็ตรหัสผ่านบ่อยเกินไป กรุณารอ 15 นาที" },
      { status: 429 }
    );
  }

  const { token, expires } = await generateResetToken();
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetTokenExp: expires },
  });
  // Not the submitted address: the database may match a look-alike of it
  // (case and accents are ignored), which can belong to someone else.
  await sendResetPasswordEmail(user.email, token);

  return NextResponse.json({ message: "Reset password email sent" });
}, jsonError({ error: "Internal server error" }));
