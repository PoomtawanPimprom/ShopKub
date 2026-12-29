"use client";
import { useEffect, useState } from "react";
import { WithDrawalRequestInterface } from "@/app/interface/withdrawalRequestInterface";
import { getWithDrawalByStoreId } from "@/app/service/withdrawal-request/service";
import { formatBaht, formatThaiDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import ListToolbar, { sortByDate, SortOrder } from "../../ListToolbar";

/** Label and color of each status name stored in the database. */
const STATUSES: Record<string, { label: string; className?: string }> = {
  pending: { label: "รอตรวจสอบ" },
  approved: { label: "อนุมัติแล้ว", className: "text-brand" },
  rejected: {
    label: "ไม่อนุมัติ",
    className: "text-red-700 dark:text-red-400",
  },
};

const getStatus = (name = "") =>
  STATUSES[name.toLowerCase()] ?? { label: name };

export default function WithdrawalRequestList({
  storeId,
}: {
  storeId: number;
}) {
  const [withdrawals, setWithdrawals] = useState<
    WithDrawalRequestInterface[] | null
  >(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  useEffect(() => {
    getWithDrawalByStoreId(storeId)
      .then((res) => setWithdrawals(res.data))
      .catch((error) => {
        console.error("Error fetching withdrawal requests:", error);
        setHasFailed(true);
      });
  }, [storeId]);

  if (!withdrawals?.length) {
    return (
      <p
        role="status"
        className="py-12 text-center text-lg text-gray-600 dark:text-gray-400"
      >
        {hasFailed
          ? "โหลดประวัติไม่สำเร็จ ลองเปิดหน้านี้ใหม่"
          : withdrawals
            ? "ยังไม่เคยเบิกเงิน"
            : "กำลังโหลด..."}
      </p>
    );
  }

  const search = searchTerm.trim().toLowerCase();
  const visibleItems = sortByDate(
    withdrawals.filter(({ bookBank, status }) =>
      [
        bookBank?.accountName,
        bookBank?.accountNumber,
        bookBank?.bankName,
        getStatus(status?.name).label,
      ].some((text) => text?.toLowerCase().includes(search))
    ),
    sortOrder
  );

  return (
    <>
      <ListToolbar
        searchLabel="ค้นหาบัญชีหรือสถานะ"
        search={searchTerm}
        onSearchChange={setSearchTerm}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
      />
      <p
        aria-live="polite"
        className="mt-3 text-gray-600 dark:text-gray-400"
      >
        {visibleItems.length === withdrawals.length
          ? `ทั้งหมด ${withdrawals.length} รายการ`
          : `พบ ${visibleItems.length} จาก ${withdrawals.length} รายการ`}
      </p>
      <ul className="mt-3 divide-y border-t dark:divide-zinc-700 dark:border-zinc-700">
        {visibleItems.map((item) => {
          const status = getStatus(item.status?.name);
          return (
            <li
              key={item.id}
              className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div className="min-w-0">
                <p className="text-xl font-bold tabular-nums">
                  {formatBaht(item.amount)}
                </p>
                <p className="break-words">
                  {item.bookBank?.bankName} {item.bookBank?.accountNumber}
                </p>
                <p className="break-words text-gray-600 dark:text-gray-400">
                  {item.bookBank?.accountName}
                </p>
                {item.message && (
                  <p className="mt-1 break-words">หมายเหตุ: {item.message}</p>
                )}
              </div>
              <div className="sm:text-right">
                <p className={cn("font-semibold", status.className)}>
                  {status.label}
                </p>
                {item.createdAt && (
                  <p className="text-gray-600 dark:text-gray-400">
                    ขอเบิก {formatThaiDate(item.createdAt)}
                  </p>
                )}
                {item.approvedAt && (
                  <p className="text-gray-600 dark:text-gray-400">
                    ตอบกลับ {formatThaiDate(item.approvedAt)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
