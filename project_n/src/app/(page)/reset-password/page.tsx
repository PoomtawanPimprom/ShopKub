"use client";

import AuthPage from "@/app/component/AuthPage";
import Input from "@/app/component/Input";
import ShowError from "@/app/component/ShowError";
import { PRIMARY_BUTTON } from "@/app/component/styles";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

const WELCOME = "ตั้งรหัสผ่านใหม่ แล้วกลับมาช้อปต่อได้เลย";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!token) {
    return (
      <AuthPage
        title="ลิงก์นี้ใช้ไม่ได้"
        description="เปิดลิงก์จากอีเมลล่าสุดอีกครั้ง หรือขอลิงก์ใหม่"
        welcome={WELCOME}
      >
        <Link
          href="/forget-password"
          className={`${PRIMARY_BUTTON} w-full`}
        >
          ขอลิงก์ใหม่
        </Link>
      </AuthPage>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }

    if (password.length < 8) {
      setError("รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "เกิดข้อผิดพลาด");
      }

      // รีเซ็ตรหัสผ่านสำเร็จ นำผู้ใช้ไปยังหน้าล็อกอิน
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthPage title="ตั้งรหัสผ่านใหม่" welcome={WELCOME}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          label="รหัสผ่านใหม่"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="อย่างน้อย 8 ตัวอักษร"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
        />
        <Input
          label="ยืนยันรหัสผ่านใหม่"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={isLoading}
        />
        {error && <ShowError error={error} />}
        <button
          type="submit"
          disabled={isLoading}
          className={`${PRIMARY_BUTTON} w-full`}
        >
          {isLoading ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}
        </button>
      </form>
    </AuthPage>
  );
}
