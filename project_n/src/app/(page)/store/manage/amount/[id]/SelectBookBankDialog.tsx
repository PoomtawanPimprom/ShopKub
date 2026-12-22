"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { WithDrawalBookBankInterface } from "@/app/interface/withDrawalBookBankInterface";
import BankLogo from "./BankLogo";

interface SelectBookBankDialogProps {
  open: boolean;
  onClose: () => void;
  selectBookBank: (item:WithDrawalBookBankInterface) => void;
  AllBookBank: WithDrawalBookBankInterface[];
}

export default function SelectBookBankDialog({
  open,
  onClose,
  selectBookBank,
  AllBookBank,
}: SelectBookBankDialogProps) {
  const handleClick = (item:WithDrawalBookBankInterface) =>{
    selectBookBank(item)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>เลือกข้อมูลบัญชี</DialogTitle>
        </DialogHeader>
        {AllBookBank.map((item) => (
          <div 
          onClick={()=>{
            handleClick(item)
          }}
          key={item.accountNumber}
          className=" flex  px-4 py-2 border rounded-lg w-full cursor-pointer hover:bg-gray-50 hover:border-blue-300  transition-all duration-200">
            <div className="flex mr-2">
              <BankLogo bankName={item.bankName} />
            </div>
            <div className="flex justify-between w-full">
              <div className="flex flex-col">
                <p className="text-base font-bold text-zinc-700">
                  {item?.accountName}
                </p>
                <p className=" text-sm text-zinc-500 text-wrap">
                  {item?.accountNumber}
                </p>
              </div>
              <div className="flex">
                <button
                  type="button"
                  className="text-sm text-blue-600 hover:text-blue-800 ml-16 sm:ml-64"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  เลือก
                </button>
              </div>
            </div>
          </div>
        ))}

      </DialogContent>
    </Dialog>
  );
}
