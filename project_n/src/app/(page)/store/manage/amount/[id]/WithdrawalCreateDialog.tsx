"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import LoadingLabel from "@/app/component/LoadingLabel";
import BankAccountForm from "./BankAccountForm";
import { createEmptyBankAccount, toastWithdrawalError } from "./withdrawalForm";
import { useToast } from "@/hooks/use-toast";
import { bankAccountSchema, validateWithZod } from "@/lib/zod/Schema";
import { useSession } from "next-auth/react";
import { createBookBank } from "@/app/service/withdrawal-bookBank/servive";

interface WithdrawalCreateDialogProps {
  open: boolean;
  onClose: () => void;
  fetchAllBook: () => void;
}

export default function WithdrawalCreateDialog({
  open,
  onClose,
  fetchAllBook,
}: WithdrawalCreateDialogProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState(createEmptyBankAccount);

  const handleWithdraw = async () => {
    try {
      setIsLoading(true);
      const data = {
        userId: Number(session?.user.id),
        bookBankTypeId: formData.bankId,
        accountNumber: formData.accountNumber,
        accountName: formData.accountName,
        bankName: formData.bankName,
      };
      validateWithZod(bankAccountSchema, data);
      const res = await createBookBank(data);
      if (!res.success) {
        throw Error(res.error);
      }
      toast({
        variant: "success",
        description: res.message,
      });
      setFormData(createEmptyBankAccount());
      fetchAllBook();
      onClose();
    } catch (error) {
      console.error("Error creating bank account:", error);
      toastWithdrawalError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (name: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>บันทึกข้อมูลบัญชีพนักงาน</DialogTitle>
          <DialogDescription>
            กรุณากรอกข้อมูลบัญชีธนาคารของท่านเพื่อรับเงิน
          </DialogDescription>
        </DialogHeader>

        <BankAccountForm formData={formData} onChange={handleFormChange} />

        <DialogFooter className="flex justify-between sm:justify-between text-white">
          <button
            className="px-4 py-2 rounded-md bg-zinc-500"
            onClick={onClose}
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
    </Dialog>
  );
}
