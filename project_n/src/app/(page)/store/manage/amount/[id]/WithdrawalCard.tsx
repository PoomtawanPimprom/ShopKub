"use client";

import { useEffect, useState } from "react";
import { PRIMARY_BUTTON } from "@/app/component/styles";
import { getAmountByStoreId } from "@/app/service/withdrawal-request/service";
import { formatBaht } from "@/lib/format";
import WithdrawalDialog from "./WithdrawalDialog";

const WITHDRAWABLE_SHARE = 0.8;
const MIN_WITHDRAWAL = 1000;

interface prop {
  storeId: number;
}

export default function WithdrawalCard({ storeId }: prop) {
  const [balance, setBalance] = useState<number | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchData = async () => {
    try {
      const { amount } = await getAmountByStoreId(storeId);
      setBalance(amount);
    } catch (error) {
      console.error("Error fetching the balance:", error);
      setHasFailed(true);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (balance === null) {
    return (
      <p role="status" className="py-12 text-center text-lg text-gray-600 dark:text-gray-400">
        {hasFailed ? "โหลดยอดเงินไม่สำเร็จ ลองเปิดหน้านี้ใหม่" : "กำลังโหลด..."}
      </p>
    );
  }

  const withdrawableAmount = balance * WITHDRAWABLE_SHARE;
  const canWithdraw = withdrawableAmount >= MIN_WITHDRAWAL;

  const handleWithdrawalSuccess = () => {
    setDialogOpen(false);
    fetchData();
  };

  return (
    <div className="mt-4 max-w-md">
      <p className="text-gray-600 dark:text-gray-400">ยอดที่เบิกได้</p>
      <p className="text-4xl font-bold tabular-nums">
        {formatBaht(withdrawableAmount)}
      </p>
      <p className="mt-1 text-gray-600 dark:text-gray-400">
        คิดเป็น 80% ของรายได้ {formatBaht(balance)}
      </p>

      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        disabled={!canWithdraw}
        aria-describedby={canWithdraw ? undefined : "withdrawal-minimum"}
        className={`${PRIMARY_BUTTON} mt-6 w-full`}
      >
        เบิกเงิน
      </button>
      {!canWithdraw && (
        <p id="withdrawal-minimum" className="mt-2">
          เบิกได้เมื่อยอดที่เบิกได้ถึง {formatBaht(MIN_WITHDRAWAL)}
        </p>
      )}

      <WithdrawalDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={handleWithdrawalSuccess}
        storeId={storeId}
        amount={withdrawableAmount}
      />
    </div>
  );
}
