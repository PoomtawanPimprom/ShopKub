"use client";

import { Store } from "lucide-react";
import { useState } from "react";
import { OUTLINE_BUTTON } from "@/app/component/styles";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { useToast } from "@/hooks/use-toast";
import { ReportShippinpAction } from "../action/waitForShip-action";
import OrderItemCard from "./OrderItemCard";
import { EmptyOrders, ORDER_BOX } from "./OrderList";

/** The items of each store, in the order they came in. */
function groupByStore(orderItems: orderItemInterface[]) {
  const groups = new Map<number, orderItemInterface[]>();
  orderItems.forEach((item) => {
    const storeId = item.product!.storeID;
    groups.set(storeId, [...(groups.get(storeId) ?? []), item]);
  });
  return Array.from(groups, ([storeId, items]) => ({
    storeId,
    storeName: items[0].product!.store!.name,
    items,
  }));
}

export default function WaitforShip({
  orderItems,
}: {
  orderItems: orderItemInterface[];
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Tells the store that the product has not arrived.
  const handleReport = async (orderItemId: number) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("orderItemId", String(orderItemId));
      const result = await ReportShippinpAction(undefined, formData);
      if (result?.message) {
        toast({ description: result.message });
      }
    } catch (error) {
      toast({
        description: "แจ้งร้านไม่สำเร็จ ลองอีกครั้ง",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (orderItems.length === 0) {
    return <EmptyOrders>ไม่มีของที่รอจัดส่ง</EmptyOrders>;
  }

  return (
    <div className="grid gap-4">
      {groupByStore(orderItems).map((store) => (
        <section className={ORDER_BOX} key={store.storeId}>
          <h2 className="flex items-center gap-2 font-semibold">
            <Store aria-hidden="true" className="w-5 h-5 shrink-0" />
            {store.storeName}
          </h2>
          <ul className="divide-y dark:divide-zinc-700">
            {store.items.map((item) => (
              <li key={item.id} className="py-4 last:pb-0">
                <OrderItemCard orderItem={item} />
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleReport(item.id)}
                    disabled={loading}
                    type="button"
                    className={`${OUTLINE_BUTTON} px-4`}
                  >
                    แจ้งร้านว่ายังไม่ได้ของ
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
