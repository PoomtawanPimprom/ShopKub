import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { OrderItemStatusId } from "@/lib/constants";
import { formatBaht, formatThaiDate, formatVariant } from "@/lib/format";
import { getUnitPrice } from "@/lib/orderPrice";

interface prop {
  orderItem: orderItemInterface;
}

/** What `updatedAt` stands for in each status. */
const DATE_LABELS: Record<number, string> = {
  [OrderItemStatusId.ToShip]: "ชำระเมื่อ",
  [OrderItemStatusId.Received]: "จัดส่งเมื่อ",
};

export default function OrderItemCard({ orderItem }: prop) {
  const { product, quantity, updatedAt } = orderItem;
  const dateLabel = DATE_LABELS[orderItem.orderItemStatusId];

  return (
    <div className="flex gap-3 sm:gap-4">
      <img
        src={product?.image?.image1}
        alt=""
        className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg object-cover bg-gray-200 dark:bg-zinc-700"
      />
      <div className="flex-1 min-w-0">
        <p className="text-base sm:text-lg font-semibold leading-snug break-words">
          {product?.name}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          {formatVariant(orderItem)} จำนวน {quantity}
        </p>
        {dateLabel && (
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            {dateLabel} {formatThaiDate(updatedAt)}
          </p>
        )}
      </div>
      <p className="text-lg font-bold tabular-nums">
        {formatBaht(quantity * getUnitPrice(orderItem))}
      </p>
    </div>
  );
}
