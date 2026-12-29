"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import BankAccountForm from "./BankAccountForm";
import { WithDrawalBookBankInterface } from "@/app/interface/withDrawalBookBankInterface";
import { bankAccountSchema, validateWithZod } from "@/lib/zod/Schema";
import {
  deleteBookBankById,
  updateBookBankById,
} from "@/app/service/withdrawal-bookBank/servive";
import { useToast } from "@/hooks/use-toast";
import ConfirmDeleteDialog from "../../ConfirmDeleteDialog";
import { createEmptyBankAccount, toastWithdrawalError } from "./withdrawalForm";

interface EditBookBankDialogProps {
  open: boolean;
  onClose: () => void;
  bookBank?: WithDrawalBookBankInterface;
  fetchAllBook: () => void;
}

const EditBookBankDialog = ({
  open,
  onClose,
  bookBank,
  fetchAllBook,
}: EditBookBankDialogProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState(createEmptyBankAccount);
  const [dialogConfirmDeleteOpen, setDialogConfirmDeleteOpen] = useState(false);

  const handleFormChange = (name: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const res = await deleteBookBankById(bookBank!.id);
      if (!res.success) {
        throw Error(res.error);
      }
      toast({
        variant: "success",
        description: res.message,
      });
      fetchAllBook();
      setDialogConfirmDeleteOpen(false);
      onClose();
    } catch (error) {
      toastWithdrawalError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      const data = {
        bankName: formData.bankName,
        accountName: formData.accountName,
        accountNumber: formData.accountNumber,
        bookBankTypeId: formData.bankId,
      };
      validateWithZod(bankAccountSchema, data);
      const res = await updateBookBankById(bookBank!.id, data);
      if (!res.success) {
        throw Error(res.error);
      }
      toast({
        variant: "success",
        description: res.message,
      });
      fetchAllBook();
      setFormData(createEmptyBankAccount());
      onClose();
    } catch (error) {
      toastWithdrawalError(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (bookBank) {
      setFormData({
        bankName: bookBank.bankName,
        accountName: bookBank.accountName,
        accountNumber: bookBank.accountNumber,
        bankId: bookBank.bookBankTypeId,
      });
    }
  }, [bookBank]);
  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>แก้ไขบัญชีธนาคาร</DialogTitle>
          </DialogHeader>
          <BankAccountForm formData={formData} onChange={handleFormChange} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onClose} className={OUTLINE_BUTTON}>
              ยกเลิก
            </button>
            <button
              disabled={isLoading}
              type="button"
              onClick={handleSubmit}
              className={PRIMARY_BUTTON}
            >
              {isLoading ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDialogConfirmDeleteOpen(true)}
            className="min-h-[44px] font-medium text-red-700 underline-offset-4 hover:underline dark:text-red-400"
          >
            ลบบัญชีนี้
          </button>
        </DialogContent>
      </Dialog>
      <ConfirmDeleteDialog
        title={`ลบบัญชี ${bookBank?.accountNumber ?? ""} ใช่ไหม`}
        loading={isLoading}
        open={dialogConfirmDeleteOpen}
        onClose={() => setDialogConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default EditBookBankDialog;
