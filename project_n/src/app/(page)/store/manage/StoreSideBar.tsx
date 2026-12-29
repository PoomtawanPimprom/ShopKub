"use client";
import {
  Banknote,
  FileClock,
  LayoutDashboard,
  PiggyBank,
  Plus,
  Settings,
  Store,
  Truck,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import SideMenu, { SideMenuItem } from "@/app/component/SideMenu";

type prop = {
  storeId: string;
};

export default function StoreSideBar({ storeId }: prop) {
  const menuItems: SideMenuItem[] = [
    {
      // On a computer the menu's title links to this page.
      href: `/store/manage/${storeId}`,
      icon: Store,
      label: "จัดการร้านค้า",
      className: "lg:hidden",
    },
    {
      href: `/store/manage/dashboard/${storeId}`,
      icon: LayoutDashboard,
      label: "แดชบอร์ด",
    },
    {
      href: `/store/manage/toShip/${storeId}`,
      icon: Truck,
      label: "สินค้าที่ต้องส่ง",
    },
    {
      href: `/store/manage/inventory/${storeId}`,
      icon: Warehouse,
      label: "คลังสินค้า",
    },
    {
      href: `/store/manage/product/${storeId}/create`,
      icon: Plus,
      label: "สร้างสินค้า",
    },
    {
      href: `/store/manage/edit/${storeId}`,
      icon: Settings,
      label: "แก้ไขรายละเอียดร้านค้า",
    },
    {
      href: `/store/manage/history/${storeId}`,
      icon: FileClock,
      label: "ประวัติการขาย",
    },
    {
      href: `/store/manage/amount/${storeId}`,
      icon: PiggyBank,
      label: "เบิกรายได้",
    },
    {
      href: `/store/manage/historyDrawal/${storeId}`,
      icon: Banknote,
      label: "ประวัติการเบิก",
    },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 min-w-0">
      <SideMenu label="จัดการร้านค้า" items={menuItems}>
        <Link
          href={`/store/manage/${storeId}`}
          className="hidden lg:block px-3 py-2 text-xl font-bold hover:underline underline-offset-4"
        >
          จัดการร้านค้า
        </Link>
      </SideMenu>
    </aside>
  );
}
