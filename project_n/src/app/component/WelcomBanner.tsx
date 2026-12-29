"use client";
import { useSession } from "next-auth/react";
import { useUser } from "../context/userContext";

export default function WelcomeBanner() {
  const { data: session } = useSession();
  const { user } = useUser();
  const name = user?.name ?? session?.user?.name;

  return (
    <h1 className="mb-3 sm:mb-4 text-xl sm:text-3xl font-bold">
      {name ? "ยินดีต้อนรับ " : "ยินดีต้อนรับสู่ "}
      <span className="text-brand">{name ? `คุณ${name}` : "ShopKub"}</span>
    </h1>
  );
}
