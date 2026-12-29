"use client";
import AuthPage from "@/app/component/AuthPage";
import Input from "@/app/component/Input";
import ShowError from "@/app/component/ShowError";
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { PRIMARY_BUTTON } from "@/app/component/styles";
import { createUser } from "@/app/service/register/service";
import { useToast } from "@/hooks/use-toast";
import { RegisterSchema, renderError, validateWithZod } from "@/lib/zod/Schema";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

function Register() {
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [error, setError] = useState("");
  const [errorZod, setErrorZod] = useState<FieldErrors | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      setErrorZod(null);
      const data = { username, email, password };
      validateWithZod(RegisterSchema, data);
      const res = await createUser(data);
      if (res.success) {
        toast({
          variant: "success",
          description: res.message,
        });
        router.push("/login");
      } else {
        setError(res.message);
      }
    } catch (error) {
      //handle validation errors from zod
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) {
        setErrorZod(fieldErrors);
        return;
      }
      const err = renderError(error);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage
      title="สมัครสมาชิก"
      welcome="บัญชีเดียว ทั้งซื้อของและเปิดร้าน"
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <Input
          label="ชื่อผู้ใช้"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          type="text"
          autoComplete="username"
          hint="อย่างน้อย 3 ตัวอักษร"
          error={errorZod?.username}
        />
        <Input
          label="อีเมล"
          type="email"
          name="email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          autoComplete="email"
          error={errorZod?.email}
        />
        <Input
          label="รหัสผ่าน"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          autoComplete="new-password"
          hint="อย่างน้อย 8 ตัวอักษร"
          error={errorZod?.password}
        />

        {error && <ShowError error={error} />}

        <button
          type="submit"
          disabled={loading}
          className={`${PRIMARY_BUTTON} w-full`}
        >
          {loading ? "กำลังสมัคร..." : "สมัครสมาชิก"}
        </button>
      </form>
      <p className="mt-4 text-center">
        มีบัญชีแล้ว{" "}
        <Link
          href="/login"
          className="inline-flex min-h-[44px] items-center font-semibold text-brand underline-offset-4 hover:underline"
        >
          เข้าสู่ระบบ
        </Link>
      </p>
    </AuthPage>
  );
}

export default Register;
