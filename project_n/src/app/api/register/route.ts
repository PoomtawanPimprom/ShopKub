import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";
import { jsonError } from "@/lib/api/routeHandler";
import { sendMail } from "@/lib/mailer";
import prisma from "@/lib/prisma/db";
import { RegisterSchema } from "@/lib/zod/Schema";

const DEFAULT_PROFILE_URL =
  "https://firebasestorage.googleapis.com/v0/b/project-n-eff9b.firebasestorage.app/o/user-profile.png?alt=media&token=30d9c36c-1638-42d5-82e7-fbd9e6f3e438";

const registerFailed = jsonError((message) => ({ success: false, message }));

function sendWelcomeEmail(email: string) {
  return sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "ยินดีต้อนรับสู่ SHOPKUB 🎉",
    html: `
      <h2>ยินดีต้อนรับสู่ SHOPKUB 🎉</h2>
      <p>ขอบคุณที่สมัครสมาชิก! คุณสามารถเริ่มต้นช้อปปิ้งและเพลิดเพลินไปกับข้อเสนอสุดพิเศษของเราได้แล้ว</p>
      <p>📦 สินค้าหลากหลาย รอคุณอยู่!<br>
      🔥 โปรโมชั่นสุดพิเศษ เฉพาะสมาชิกใหม่!<br>
      🎁 รับคูปองส่วนลดแรกเข้า เมื่อสั่งซื้อครั้งแรก</p>
      <p>ไปที่เว็บไซต์ของเราเพื่อเริ่มต้น:</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}" 
         style="display: inline-block; padding: 10px 20px; color: #fff; background-color: #ff5733; text-decoration: none; border-radius: 5px;">
        ไปที่หน้าแรก
      </a>
      <p>ขอให้สนุกกับการช้อปปิ้ง! 🛍️</p>
      <p>ทีมงาน SHOPKUB</p>`,
  });
}

export async function POST(request: NextRequest) {
  const { username, email, password } = await request.json();

  if (!username && !email && !password) {
    return NextResponse.json(
      { success: false, message: "โปรดกรอกข้อมูลให้ครบถ้วน" },
      { status: 400 }
    );
  }
  const validation = RegisterSchema.safeParse({ username, email, password });
  if (!validation.success) {
    return NextResponse.json(
      { success: false, message: validation.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    await prisma.user.create({
      data: {
        name: username,
        username,
        email,
        password: bcrypt.hashSync(password, 10),
        profile: DEFAULT_PROFILE_URL,
      },
    });
    // The account exists by now, so a mail that fails must not fail the sign-up.
    await sendWelcomeEmail(email).catch((error) =>
      console.error("Error sending the welcome email:", error)
    );

    return NextResponse.json(
      { success: true, message: "สมัครสมาชิกสำเร็จ" },
      { status: 200 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Username หรือ email ถูกใช้แล้ว" },
        { status: 400 }
      );
    }
    return registerFailed(error);
  }
}
