"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import BankAccountForm from "./BankAccountForm";
import { createEmptyBankAccount, toastWithdrawalError } from "./withdrawalForm";
import { useToast } from "@/hooks/use-toast";
import { bankAccountSchema, validateWithZod } from "@/lib/zod/Schema";
import { useSession } from "next-auth/react";
import { createBookBank } from "@/app/service/withdrawal-bookBank/servive";

interface WithdrawalCreateDialogProps {
  open: boolean;
  onClose: () => void;
  /** The first account becomes the default one. */
  isFirst: boolean;
  fetchAllBook: () => void;
}

export default function WithdrawalCreateDialog({
  open,
  onClose,
  isFirst,
  fetchAllBook,
}: WithdrawalCreateDialogProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState(createEmptyBankAccount);

  const handleCreate = async () => {
    try {
      setIsLoading(true);
      const data = {
        userId: Number(session?.user.id),
        bookBankTypeId: formData.bankId,
        accountNumber: formData.accountNumber,
        accountName: formData.accountName,
        bankName: formData.bankName,
        Default: isFirst,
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
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>เพิ่มบัญชีธนาคาร</DialogTitle>
        </DialogHeader>

        <BankAccountForm formData={formData} onChange={handleFormChange} />

        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={OUTLINE_BUTTON} onClick={onClose}>
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={isLoading}
            className={PRIMARY_BUTTON}
          >
            {isLoading ? "กำลังบันทึก..." : "บันทึกบัญชี"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
