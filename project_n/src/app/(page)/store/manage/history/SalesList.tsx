"use client";
import { useState } from "react";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { formatBaht, formatThaiDate, formatVariant } from "@/lib/format";
import { getUnitPrice } from "@/lib/orderPrice";
import ListToolbar, { sortByDate, SortOrder } from "../ListToolbar";

export default function SalesList({ items }: { items: orderItemInterface[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  if (items.length === 0) {
    return (
      <p className="py-12 text-center text-lg text-gray-600 dark:text-gray-400">
        ยังไม่มีคำสั่งซื้อ
      </p>
    );
  }

  const search = searchTerm.trim().toLowerCase();
  const visibleItems = sortByDate(
    items.filter((item) =>
      [item.product?.name, item.color, item.size].some((text) =>
        text?.toLowerCase().includes(search)
      )
    ),
    sortOrder
  );

  return (
    <>
      <ListToolbar
        searchLabel="ค้นหาสินค้า สี หรือไซส์"
        search={searchTerm}
        onSearchChange={setSearchTerm}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
      />
      <p
        aria-live="polite"
        className="mt-3 text-gray-600 dark:text-gray-400"
      >
        {visibleItems.length === items.length
          ? `ทั้งหมด ${items.length} รายการ`
          : `พบ ${visibleItems.length} จาก ${items.length} รายการ`}
      </p>
      <ul className="mt-3 divide-y border-t dark:divide-zinc-700 dark:border-zinc-700">
        {visibleItems.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[64px_minmax(0,1fr)_auto]"
          >
            <img
              src={item.product?.image?.image1}
              alt=""
              className="h-16 w-16 rounded-lg bg-gray-200 object-cover dark:bg-zinc-700"
            />
            <div>
              <p className="break-words font-semibold leading-snug">
                {item.product?.name}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {formatVariant(item)} {formatBaht(getUnitPrice(item))} x{" "}
                {item.quantity}
              </p>
            </div>
            <div className="col-start-2 sm:col-start-3 sm:text-right">
              <p className="text-lg font-bold tabular-nums">
                {formatBaht(getUnitPrice(item) * item.quantity)}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {item.orderItemStatus?.name} {formatThaiDate(item.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
