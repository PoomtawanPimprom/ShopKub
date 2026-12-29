import {
  LayoutDashboard,
  PackagePlus,
  Settings,
  Truck,
  Warehouse,
} from "lucide-react";
import Link from "next/link";
import { OrderItemStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { requireStoreOwnerPage } from "../requireStoreOwnerPage";
import StorePage from "../StorePage";

export default async function ManageStorePage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const storeId = Number(params.id);
  await requireStoreOwnerPage(storeId);

  const toShipCount = await prisma.orderItem.count({
    where: { storeId, orderItemStatusId: OrderItemStatusId.ToShip },
  });

  const links = [
    {
      icon: LayoutDashboard,
      title: "แดชบอร์ด",
      description: "ยอดขาย สินค้าขายดี และของใกล้หมด",
      href: `/store/manage/dashboard/${storeId}`,
    },
    {
      icon: Warehouse,
      title: "คลังสินค้า",
      description: "ดูจำนวนคงเหลือและแก้ไขสินค้า",
      href: `/store/manage/inventory/${storeId}`,
    },
    {
      icon: PackagePlus,
      title: "สร้างสินค้า",
      description: "เพิ่มสินค้าใหม่เข้าร้าน",
      href: `/store/manage/product/${storeId}/create`,
    },
    {
      icon: Settings,
      title: "แก้ไขรายละเอียดร้านค้า",
      description: "ชื่อร้าน คำอธิบาย และรูปร้าน",
      href: `/store/manage/edit/${storeId}`,
    },
  ];

  return (
    <StorePage storeId={storeId} title="ภาพรวมร้านค้า">
      <Link
        href={`/store/manage/toShip/${storeId}`}
        className="mt-4 flex items-center gap-4 rounded-lg bg-primary p-4 text-white hover:bg-primary/90 sm:p-6"
      >
        <Truck aria-hidden="true" className="h-8 w-8 shrink-0" />
        <span className="text-xl font-bold">
          {toShipCount > 0
            ? `มีของต้องส่ง ${toShipCount} รายการ`
            : "ไม่มีของที่ต้องส่ง"}
        </span>
      </Link>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {links.map(({ icon: Icon, title, description, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-center gap-4 rounded-lg border p-4 hover:border-primary dark:border-zinc-700 dark:hover:border-brand"
            >
              <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-brand" />
              <span>
                <span className="block text-lg font-semibold">{title}</span>
                <span className="block text-gray-600 dark:text-gray-400">
                  {description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </StorePage>
  );
}
