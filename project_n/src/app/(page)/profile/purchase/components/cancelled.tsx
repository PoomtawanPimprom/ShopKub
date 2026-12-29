import { orderDetailInterface } from "@/app/interface/orderDetailInterface";
import OrderItemCard from "./OrderItemCard";
import { EmptyOrders, ORDER_BOX } from "./OrderList";

export default function Cancelled({
  orders,
}: {
  orders: orderDetailInterface[];
}) {
  if (orders.length === 0) {
    return <EmptyOrders>ยังไม่มีรายการที่ยกเลิก</EmptyOrders>;
  }

  return (
    <div className="grid gap-4">
      {orders.map((order) => (
        <section className={ORDER_BOX} key={order.id}>
          <h2 className="font-semibold">คำสั่งซื้อเลขที่ {order.id}</h2>
          <ul className="divide-y dark:divide-zinc-700">
            {order.OrderItem?.map((orderItem) => (
              <li key={orderItem.id} className="py-4 last:pb-0">
                <OrderItemCard orderItem={orderItem} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
