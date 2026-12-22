"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import LoadingLabel from "@/app/component/LoadingLabel";
import BankAccountForm from "./BankAccountForm";
import { WithDrawalBookBankInterface } from "@/app/interface/withDrawalBookBankInterface";
import { bankAccountSchema, validateWithZod } from "@/lib/zod/Schema";
import {
  deleteBookBankById,
  updateBookBankById,
} from "@/app/service/withdrawal-bookBank/servive";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";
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
        bankId: formData.bankId,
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
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>แก้ไขบัญชีธนาคาร</DialogTitle>
        </DialogHeader>
        <BankAccountForm formData={formData} onChange={handleFormChange} />
        <div className="w-full  p-1 rounded-lg">
          <div className="flex justify-between items-center w-full pt-4 border-t border-gray-200">
            <div>
              <button
                onClick={() => setDialogConfirmDeleteOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-opacity-50 shadow-sm"
              >
                <Trash2 size={18} />
                <span>ลบ</span>
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
              >
                ยกเลิก
              </button>
              <button
                disabled={isLoading}
                type="button"
                onClick={handleSubmit}
                className="bg-primary hover:bg-primary/80 px-4 py-2 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <LoadingLabel>กำลังทำบันทึก...</LoadingLabel>
                ) : (
                  "บันทึก"
                )}
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
      <ConfirmDeleteDialog
        loading={isLoading}
        open={dialogConfirmDeleteOpen}
        onClose={() => setDialogConfirmDeleteOpen(false)}
        deleteFunc={handleDelete}
      />
    </Dialog>
  );
};

export default EditBookBankDialog;
