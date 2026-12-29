"use client";
import AuthPage from "@/app/component/AuthPage";
import Input from "@/app/component/Input";
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { PRIMARY_BUTTON } from "@/app/component/styles";
import { useToast } from "@/hooks/use-toast";
import { LoginSchema, validateWithZod } from "@/lib/zod/Schema";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

const LoginPage = () => {
  const { toast } = useToast();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<FieldErrors | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError(null);
      validateWithZod(LoginSchema, { username, password });
      const result = await signIn("credentials", {
        redirect: false,
        username,
        password,
      });
      if (!result?.ok) {
        toast({
          title: "เข้าสู่ระบบไม่สำเร็จ",
          description: result?.error,
          variant: "destructive",
        });
        return;
      }
      toast({ title: "เข้าสู่ระบบแล้ว", variant: "success" });
      setTimeout(() => {
        router.push("/");
      }, 1000);
    } catch (error) {
      //handle validation errors from zod
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage
      title="เข้าสู่ระบบ"
      welcome="ยินดีต้อนรับสู่ ShopKub"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="ชื่อผู้ใช้"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          type="text"
          autoComplete="username"
          error={error?.username}
        />
        <div>
          <Input
            label="รหัสผ่าน"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            error={error?.password}
          />
          <Link
            href="/forget-password"
            className="inline-flex min-h-[44px] items-center font-medium text-brand underline-offset-4 hover:underline"
          >
            ลืมรหัสผ่าน
          </Link>
        </div>
        <button
          type="submit"
          disabled={loading}
          className={`${PRIMARY_BUTTON} w-full`}
        >
          {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        </button>
      </form>
      <p className="mt-4 text-center">
        ยังไม่มีบัญชี{" "}
        <Link
          href="/register"
          className="inline-flex min-h-[44px] items-center font-semibold text-brand underline-offset-4 hover:underline"
        >
          สมัครสมาชิก
        </Link>
      </p>
    </AuthPage>
  );
};

export default LoginPage;
