"use client";
import React from "react";
import {
  KeyRound,
  MapPin,
  Package,
  PlusCircle,
  TicketPercent,
  User,
} from "lucide-react";
import Link from "next/link";
import Avatar from "@/app/component/Avatar";
import SideMenu, { SideMenuItem } from "@/app/component/SideMenu";
import { CARD, OUTLINE_BUTTON } from "@/app/component/styles";
import { userInterface } from "@/app/interface/userInterface";

type MenuLeftProps = {
  userdata?: userInterface | null;
  profile: userInterface;
  checkCreatedStore: string | null | undefined;
};

const MENU_ITEMS: SideMenuItem[] = [
  { href: "/profile", label: "จัดการบัญชี", shortLabel: "บัญชี", icon: User },
  {
    href: "/profile/address",
    label: "จัดการที่อยู่",
    shortLabel: "ที่อยู่",
    icon: MapPin,
  },
  {
    href: "/profile/password",
    label: "เปลี่ยนรหัสผ่าน",
    shortLabel: "รหัสผ่าน",
    icon: KeyRound,
  },
  {
    href: "/profile/purchase",
    label: "คำสั่งซื้อสินค้า",
    shortLabel: "คำสั่งซื้อ",
    icon: Package,
  },
  { href: "/profile/discount", label: "คูปอง", icon: TicketPercent },
];

export default function MenuLeft({
  userdata,
  profile,
  checkCreatedStore,
}: MenuLeftProps) {
  return (
    <aside className="w-full lg:w-72 shrink-0 min-w-0 grid gap-4">
      <div className={`${CARD} hidden lg:flex items-center gap-4 p-4`}>
        <Avatar src={profile.profile} className="w-14 h-14" />
        <div className="min-w-0">
          <p className="text-lg font-semibold break-words">
            {userdata?.name || profile.name}
          </p>
          <p className="break-words text-gray-600 dark:text-gray-400">
            {profile.username}
          </p>
        </div>
      </div>

      <SideMenu label="บัญชีของฉัน" items={MENU_ITEMS} />

      {checkCreatedStore === "" && (
        <Link href="/store/create" className={`${OUTLINE_BUTTON} px-5`}>
          <PlusCircle aria-hidden="true" className="w-5 h-5" />
          สร้างร้านค้าใหม่
        </Link>
      )}
    </aside>
  );
}
