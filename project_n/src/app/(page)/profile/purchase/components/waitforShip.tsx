"use client";

import { getUnitPrice } from "@/lib/orderPrice";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { GetAllOrderItemsWaitToShip } from "@/app/service/orderItem/service";
import { useSession } from "next-auth/react";
import  { useEffect, useState } from "react";
import { ReportShippinpAction } from "../action/waitForShip-action";
import { useToast } from "@/hooks/use-toast";
import OrderItemCard_waitforship, { WaitForShipProduct } from "./OrderItemCard_waitforship";

export default function WaitforShip() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [OrderItemsWaitToShip, setOrderItemsWaitToShip] = useState<
    orderItemInterface[]
  >([]);

  // Fetch data from the API
  const fetchData = async () => {
    const data = await GetAllOrderItemsWaitToShip(Number(session?.user.id));
    setOrderItemsWaitToShip(data);
  };

  // Handle submit for reporting shipping
  const handleSubmit = async (orderItemId: number) => {
    const formData = new FormData();
    formData.append("orderItemId", String(orderItemId));

    const result = await ReportShippinpAction(undefined, formData);
    if (result?.message) {
      toast({
        title: "แจ้งเตือน",
        description: result.message,
      });
    }
  };

  // Handle the click event of the button
  const handleButtonClick = async (orderItemId: number) => {
    try {
      setLoading(true);
      await handleSubmit(orderItemId);
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถแจ้งร้านค้าได้ กรุณาลองใหม่",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when session is available
  useEffect(() => {
    if (session?.user.id) {
      fetchData();
    }
  }, [session]);

  type groupByStoreType = {
    name: string;
    product: WaitForShipProduct[];
  };

  const groupedByStore = OrderItemsWaitToShip.reduce<groupByStoreType[]>(
    (acc, item) => {
      const storeName = item.product!.store!.name;

      const productWithTotal = {
        ...item.product!,
        orderItemId: item.id,
        price: getUnitPrice(item),
        total: item.quantity * getUnitPrice(item),
        quantity: item.quantity,
        color: item.color,
        size: item.size,
        updatedAt: item.updatedAt,
        orderItemStatusId: item.orderItemStatusId,
      };
      const existingStore = acc.find((store) => store.name === storeName);
      if (existingStore) {
        existingStore.product.push(productWithTotal);
      } else {
        acc.push({
          name: storeName,
          product: [productWithTotal],
        });
      }

      return acc;
    },
    []
  );

  return (
    <div className="max-w-7xl mx-auto p-4 hover:shadow-lg  rounded-lg">
      {groupedByStore.map((store, index) => (
        <div
          className="flex flex-col space-y-2 border p-4 rounded-lg dark:bg-zinc-900"
          key={index}
        >
          <p className="font-bold text-2xl mb-2">{store.name}</p>
          {store.product.map((item, index) => (
            <div key={`${item.name} + ${index}`}>
              <OrderItemCard_waitforship product={item} />
              <div className="flex justify-end">
                <button
                  onClick={() => handleButtonClick(item.orderItemId)}
                  disabled={loading}
                  type="button"
                  className={`px-6 py-2 bg-primary text-white rounded-lg ${
                    loading ? "opacity-10" : ""
                  }`}
                >
                  ยังไม่ได้รับสินค้า
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
