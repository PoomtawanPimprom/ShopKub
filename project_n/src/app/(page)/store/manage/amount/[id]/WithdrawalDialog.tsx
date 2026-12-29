"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { createWithDrawalReq } from "@/app/service/withdrawal-request/service";
import {
  getAllBookBankByUserId,
  updateDefaultBookBank,
} from "@/app/service/withdrawal-bookBank/servive";

import { WithDrawalBookBankInterface } from "@/app/interface/withDrawalBookBankInterface";
import { formatBaht } from "@/lib/format";
import { validateWithZod, withDrawalReqSchema } from "@/lib/zod/Schema";

import WithdrawalCreateDialog from "./WithdrawalCreateDialog";
import BankLogo from "./BankLogo";
import EditBookBankDialog from "./EditBookBankDialog";
import { toastWithdrawalError } from "./withdrawalForm";

interface WithdrawalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  storeId: number;
  amount: number;
}

export default function WithdrawalDialog({
  open,
  onOpenChange,
  onSuccess,
  storeId,
  amount,
}: WithdrawalDialogProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [bookBanks, setBookBanks] = useState<WithDrawalBookBankInterface[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // whether the selected account becomes the default one
  const [makeDefault, setMakeDefault] = useState(false);

  const [dialogCreateOpen, setDialogCreateOpen] = useState(false);
  const [editing, setEditing] = useState<WithDrawalBookBankInterface>();

  const defaultBookBank = bookBanks.find((item) => item.default);

  const handleWithdraw = async () => {
    try {
      setIsLoading(true);
      const data = {
        storeId,
        amount,
        bookBankId: selectedId ?? undefined,
      };
      validateWithZod(withDrawalReqSchema, data);
      if (
        makeDefault &&
        selectedId &&
        defaultBookBank &&
        defaultBookBank.id !== selectedId
      ) {
        await updateDefaultBookBank(defaultBookBank.id, selectedId);
      }
      const res = await createWithDrawalReq(data);
      if (!res.success) {
        throw Error(res.error);
      }
      toast({
        variant: "success",
        description: res.message,
      });
      onSuccess();
    } catch (error) {
      console.error("Error requesting withdrawal:", error);
      toastWithdrawalError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchData = async () => {
    if (!session?.user?.id) return;

    const res = await getAllBookBankByUserId(Number(session.user.id));
    const fetched: WithDrawalBookBankInterface[] = res.bookBank;
    setBookBanks(fetched);
    // Keeps the choice unless that account was deleted.
    setSelectedId((current) =>
      fetched.some(({ id }) => id === current)
        ? current
        : ((fetched.find((item) => item.default) ?? fetched[0])?.id ?? null)
    );
  };

  useEffect(() => {
    if (open) fetchData();
  }, [open]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>เบิกเงิน {formatBaht(amount)}</DialogTitle>
            <DialogDescription className="text-base">
              เลือกบัญชีที่จะรับเงิน
            </DialogDescription>
          </DialogHeader>

          {bookBanks.length > 0 && (
            <ul className="grid gap-2">
              {bookBanks.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-lg border pr-1 has-[:checked]:border-primary dark:border-zinc-600 dark:has-[:checked]:border-brand"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-2">
                    <input
                      type="radio"
                      name="bookBank"
                      checked={item.id === selectedId}
                      onChange={() => {
                        setSelectedId(item.id);
                        setMakeDefault(false);
                      }}
                      className="h-5 w-5 shrink-0 accent-primary"
                    />
                    <BankLogo bankName={item.bankName} />
                    <span className="min-w-0">
                      <span className="block break-words font-semibold">
                        {item.accountName}
                      </span>
                      <span className="block break-words text-gray-600 dark:text-gray-400">
                        {item.accountNumber}
                        {item.default && " บัญชีหลัก"}
                      </span>
                    </span>
                  </label>
                  <button
                    type="button"
                    aria-label={`แก้ไขบัญชี ${item.accountNumber}`}
                    className="min-h-[44px] shrink-0 rounded-lg px-3 font-medium text-brand underline-offset-4 hover:underline"
                    onClick={() => setEditing(item)}
                  >
                    แก้ไข
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => setDialogCreateOpen(true)}
            className={OUTLINE_BUTTON}
          >
            + เพิ่มบัญชีธนาคาร
          </button>

          {defaultBookBank && selectedId !== defaultBookBank.id && (
            <label className="flex min-h-[44px] items-center gap-2">
              <input
                type="checkbox"
                checked={makeDefault}
                onChange={(e) => setMakeDefault(e.target.checked)}
                className="h-5 w-5 accent-primary"
              />
              ตั้งเป็นบัญชีหลัก
            </label>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={OUTLINE_BUTTON}
              onClick={() => onOpenChange(false)}
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleWithdraw}
              disabled={isLoading || selectedId === null}
              className={PRIMARY_BUTTON}
            >
              {isLoading ? "กำลังส่งคำขอ..." : "เบิกเงิน"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <WithdrawalCreateDialog
        open={dialogCreateOpen}
        onClose={() => setDialogCreateOpen(false)}
        isFirst={bookBanks.length === 0}
        fetchAllBook={fetchData}
      />
      <EditBookBankDialog
        bookBank={editing}
        open={!!editing}
        onClose={() => setEditing(undefined)}
        fetchAllBook={fetchData}
      />
    </>
  );
}
