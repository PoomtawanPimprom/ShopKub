"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import { NotebookPen, ReceiptText } from "lucide-react";
import Link from "next/link";
import PrintReceipt from "@/app/(page)/test-print-pdf/receipt";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import { useUser } from "@/app/context/userContext";
import { orderDetailInterface } from "@/app/interface/orderDetailInterface";
import OrderItemCard from "./OrderItemCard";
import { EmptyOrders, ORDER_BOX } from "./OrderList";

const REVIEW_PERIOD_MS = 3 * 24 * 60 * 60 * 1000;

export default function Complete({
  orders,
}: {
  orders: orderDetailInterface[];
}) {
  const { user } = useUser();

  if (orders.length === 0) {
    return <EmptyOrders>ยังไม่มีของที่จัดส่งแล้ว</EmptyOrders>;
  }

  return (
    <div className="grid gap-4">
      {orders.map((order) => (
        <section className={ORDER_BOX} key={order.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">คำสั่งซื้อเลขที่ {order.id}</h2>
            {user && order.payment && (
              <PDFDownloadLink
                document={
                  <PrintReceipt
                    user={user}
                    orderDatail={order}
                    OrderItems={order.OrderItem!}
                    payment={order.payment}
                  />
                }
                fileName={`shopkub-receipt-${order.id}.pdf`}
                className={`${OUTLINE_BUTTON} px-4`}
              >
                <ReceiptText aria-hidden="true" className="w-5 h-5" />
                พิมพ์ใบเสร็จ
              </PDFDownloadLink>
            )}
          </div>
          <ul className="divide-y dark:divide-zinc-700">
            {order.OrderItem?.map((orderItem) => (
              <li key={orderItem.id} className="py-4 last:pb-0">
                <OrderItemCard orderItem={orderItem} />
                {/* Reviews are open for 3 days after the order. */}
                {Date.now() - new Date(orderItem.createdAt).getTime() <=
                  REVIEW_PERIOD_MS && (
                  <div className="mt-3 flex justify-end">
                    <Link
                      href={`/review?pId=${orderItem.productId}`}
                      className={`${PRIMARY_BUTTON} px-5`}
                    >
                      <NotebookPen aria-hidden="true" className="w-5 h-5" />
                      รีวิวสินค้า
                    </Link>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
