"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import LoadingLabel from "@/app/component/LoadingLabel";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { createWithDrawalReq } from "@/app/service/withdrawal-request/service";
import {
  getAllBookBankByUserId,
  updateDefaultBookBank,
} from "@/app/service/withdrawal-bookBank/servive";

import { WithDrawalBookBankInterface } from "@/app/interface/withDrawalBookBankInterface";
import { validateWithZod, withDrawalReqSchema } from "@/lib/zod/Schema";

import WithdrawalCreateDialog from "./WithdrawalCreateDialog";
import BankLogo from "./BankLogo";
import EditBookBankDialog from "./EditBookBankDialog";
import SelectBookBankDialog from "./SelectBookBankDialog";
import { toastWithdrawalError } from "./withdrawalForm";

interface WithdrawalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  withdrawableAmount: number;
  storeId: number;
  amount: number;
}

export default function WithdrawalDialog({
  open,
  onOpenChange,
  onClose,
  withdrawableAmount,
  storeId,
  amount,
}: WithdrawalDialogProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [allBookBank, setAllBookBank] = useState<WithDrawalBookBankInterface[]>(
    []
  );

  const [selectBookBank, setSelectBookBank] =
    useState<WithDrawalBookBankInterface>();
  const [isLoading, setIsLoading] = useState(false);
  // whether the selected account becomes the default one
  const [defaultStatus, setDefaultStatus] = useState(false);

  const [dialogCreateOpen, setDialogCreateOpen] = useState(false);
  const [dialogEditOpen, setDialogEditOpen] = useState(false);
  const [dialogSelectOpen, setDialogSelectOpen] = useState(false);

  const handleWithdraw = async () => {
    try {
      setIsLoading(true);
      const data = {
        storeId,
        amount,
        bookBankId: selectBookBank?.id,
      };
      validateWithZod(withDrawalReqSchema, data);
      if (defaultStatus) {
        const currentBookbank = allBookBank.find(
          (item) => item.default === true
        );
        await updateDefaultBookBank(currentBookbank?.id!, selectBookBank?.id!);
      }
      const res = await createWithDrawalReq(data);
      if (!res.success) {
        throw Error(res.error);
      }
      toast({
        variant: "success",
        description: res.message,
      });
      onClose();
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
    const bookBanks: WithDrawalBookBankInterface[] = res.bookBank;
    setAllBookBank(bookBanks);

    const defaultBookBank = bookBanks.find((item) => item.default === true);
    if (defaultBookBank && defaultBookBank.id !== null) {
      localStorage.setItem("bbid", String(defaultBookBank.id));
      setSelectBookBank(defaultBookBank);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const hasDefaultBookBank = allBookBank.some(
      (item) => item.default === true
    );
    if (hasDefaultBookBank) {
      setSelectBookBank(allBookBank[0]);
      setDefaultStatus(true);
    } else {
      setSelectBookBank(undefined);
    }
  }, [selectBookBank]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>ข้อมูลบัญชีสำหรับการเบิกเงิน</DialogTitle>
          <DialogDescription>
            กรุณากรอกข้อมูลบัญชีธนาคารของท่านเพื่อรับเงิน จำนวน{" "}
            {withdrawableAmount.toLocaleString("th-TH", {
              minimumFractionDigits: 2,
            })}{" "}
            บาท
          </DialogDescription>
        </DialogHeader>
        <div className="my-4">
          <div className="flex justify-between w-full">
            <label className="flex text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">
              เลือกบัญชีธนาคาร
            </label>
            <button
              onClick={() => setDialogCreateOpen(true)}
              className=" text-sm text-primary hover:underline"
              type="button"
            >
              + เพิ่มบัญชีธนาคาร
            </button>
          </div>
          <div
            onClick={() => setDialogSelectOpen(true)}
            className="group relative flex mt-1 px-4 py-2 border rounded-lg w-full cursor-pointer hover:bg-gray-50 hover:border-blue-300  transition-all duration-200"
          >
            <div className="flex mr-2">
              <BankLogo bankName={selectBookBank?.bankName} />
            </div>
            <p className="absolute hidden group-hover:block text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-md top-0 right-0 mr-16 -mt-2">
              กดเพื่อเลือกบัญชี
            </p>
            <div className="flex justify-between w-full">
              <div className="flex flex-col">
                <p className="text-base font-bold text-zinc-700">
                  {selectBookBank?.accountName}
                </p>
                <p className=" text-sm text-zinc-500 text-wrap">
                  {selectBookBank?.accountNumber}
                </p>
              </div>
              <div className="flex">
                <button
                  type="button"
                  className="text-sm text-blue-600 hover:text-blue-800 ml-16 sm:ml-64"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDialogEditOpen(true);
                  }}
                >
                  แก้ไข
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex">
          <input
            type="checkbox"
            name="default"
            id="default"
            checked={defaultStatus}
            onChange={(e) => {
              setDefaultStatus(e.target.checked);
            }}
            className="mr-2"
          />
          <label
            htmlFor="default"
            className="text-sm text-zinc-700 dark:text-zinc-200"
          >
            ตั้งค่าบัญชีนี้เป็นบัญชีหลัก
          </label>
        </div>

        <DialogFooter className="flex justify-between sm:justify-between text-white">
          <button
            className="px-4 py-2 rounded-md bg-zinc-500"
            onClick={() => onOpenChange(false)}
          >
            ยกเลิก
          </button>
          <button
            onClick={handleWithdraw}
            disabled={isLoading}
            className="bg-primary hover:bg-primary/80 px-4 py-2 rounded-md"
          >
            {isLoading ? (
              <LoadingLabel>กำลังทำรายการ...</LoadingLabel>
            ) : (
              "เบิกเงิน"
            )}
          </button>
        </DialogFooter>
      </DialogContent>
      <WithdrawalCreateDialog
        open={dialogCreateOpen}
        onClose={() => setDialogCreateOpen(false)}
        fetchAllBook={fetchData}
      />
      <EditBookBankDialog
        bookBank={selectBookBank}
        open={dialogEditOpen}
        onClose={() => setDialogEditOpen(false)}
        fetchAllBook={fetchData}
      />
      <SelectBookBankDialog
        open={dialogSelectOpen}
        onClose={() => setDialogSelectOpen(false)}
        selectBookBank={setSelectBookBank}
        AllBookBank={allBookBank}
      />
    </Dialog>
  );
}
