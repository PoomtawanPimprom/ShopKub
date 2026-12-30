"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  CARD,
  PAGE_BACKGROUND,
  SIDE_MENU_PAGE,
} from "@/app/component/styles";
import { orderDetailInterface } from "@/app/interface/orderDetailInterface";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { userInterface } from "@/app/interface/userInterface";
import {
  GetAllOrderItemsCancel,
  GetAllOrderItemsComplete,
  GetAllOrderItemsWaitToShip,
} from "@/app/service/orderItem/service";
import { getUserById } from "@/app/service/profile/service";
import { cn } from "@/lib/utils";
import { createEmptyUser } from "../emptyUser";
import MenuLeft from "../menuleft";
import Cancelled from "./components/cancelled";
import Complete from "./components/complete";
import WaitforShip from "./components/waitforShip";

interface Orders {
  toShip: orderItemInterface[];
  complete: orderDetailInterface[];
  cancelled: orderDetailInterface[];
}

type TabId = keyof Orders;

const countItems = (orders: orderDetailInterface[]) =>
  orders.reduce((sum, order) => sum + (order.OrderItem?.length ?? 0), 0);

export default function MyPurchase() {
  const { data: session } = useSession();
  const userId = Number(session?.user.id);
  const [activeTab, setActiveTab] = useState<TabId>("toShip");
  const [userData, setUserData] = useState<userInterface>(createEmptyUser);
  const [orders, setOrders] = useState<Orders | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const fetchOrders = async () => {
    setHasFailed(false);
    try {
      const [toShip, complete, cancelled] = await Promise.all([
        GetAllOrderItemsWaitToShip(userId),
        GetAllOrderItemsComplete(userId),
        GetAllOrderItemsCancel(userId),
      ]);
      setOrders({ toShip, complete, cancelled });
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setHasFailed(true);
    }
  };

  useEffect(() => {
    if (!userId) return;
    getUserById(userId).then(setUserData);
    fetchOrders();
  }, [userId]);

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "toShip", label: "รอจัดส่ง", count: orders?.toShip.length },
    {
      id: "complete",
      label: "จัดส่งแล้ว",
      count: orders ? countItems(orders.complete) : undefined,
    },
    { id: "cancelled", label: "ยกเลิก" },
  ];

  return (
    <section id="profile" className={PAGE_BACKGROUND}>
      <div className={SIDE_MENU_PAGE}>
        <MenuLeft
          checkCreatedStore={session?.user.storeId}
          profile={userData}
        />

        <div className={`${CARD} animate-appear w-full flex-1 min-w-0 p-4 sm:p-6`}>
          <h1 className="text-2xl sm:text-3xl font-bold">คำสั่งซื้อสินค้า</h1>
          <div
            role="group"
            aria-label="สถานะคำสั่งซื้อ"
            className="flex mt-2 -mx-4 px-4 sm:mx-0 sm:px-0 border-b dark:border-zinc-700"
          >
            {tabs.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex-1 sm:flex-none min-h-[48px] sm:px-5 border-b-[3px] font-semibold whitespace-nowrap transition-colors focus-visible:-outline-offset-2",
                  activeTab === id
                    ? "border-brand text-brand"
                    : "border-transparent text-gray-600 hover:text-foreground dark:text-gray-400"
                )}
              >
                {label}
                {!!count && ` ${count}`}
              </button>
            ))}
          </div>

          <div key={activeTab} className="mt-4 animate-fade">
            {hasFailed ? (
              <div className="py-12 text-center">
                <p className="text-lg">โหลดคำสั่งซื้อไม่สำเร็จ</p>
                <button
                  type="button"
                  onClick={fetchOrders}
                  className="min-h-[44px] px-3 font-semibold text-brand hover:underline underline-offset-4"
                >
                  ลองอีกครั้ง
                </button>
              </div>
            ) : !orders ? (
              <p
                role="status"
                className="py-12 text-center text-gray-600 dark:text-gray-400"
              >
                กำลังโหลด
              </p>
            ) : activeTab === "toShip" ? (
              <WaitforShip orderItems={orders.toShip} />
            ) : activeTab === "complete" ? (
              <Complete orders={orders.complete} />
            ) : (
              <Cancelled orders={orders.cancelled} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
