"use client";

import AuthPage from "@/app/component/AuthPage";
import Input from "@/app/component/Input";
import ShowError from "@/app/component/ShowError";
import { PRIMARY_BUTTON } from "@/app/component/styles";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "เกิดข้อผิดพลาด");
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthPage
      title="ลืมรหัสผ่าน"
      description="กรอกอีเมลที่ใช้สมัคร แล้วเราจะส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้"
      welcome="ตั้งรหัสผ่านใหม่ แล้วกลับมาช้อปต่อได้เลย"
    >
      {success ? (
        <div role="status">
          <p className="text-lg font-semibold">ส่งอีเมลแล้ว</p>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            เปิดลิงก์ในอีเมลเพื่อตั้งรหัสผ่านใหม่ ถ้าไม่เจอให้ดูในโฟลเดอร์จดหมายขยะ
          </p>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            label="อีเมล"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
          {error && <ShowError error={error} />}
          <button
            type="submit"
            disabled={isLoading || !email}
            className={`${PRIMARY_BUTTON} w-full`}
          >
            {isLoading ? "กำลังส่ง..." : "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
          </button>
        </form>
      )}
      <Link
        href="/login"
        className="mt-4 inline-flex min-h-[44px] items-center font-medium text-brand underline-offset-4 hover:underline"
      >
        กลับไปหน้าเข้าสู่ระบบ
      </Link>
    </AuthPage>
  );
}
