import { MdEdit } from "react-icons/md";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { discountInterface } from "@/app/interface/discountInterface";
import PromotionField from "./PromotionField";

interface EditPromotionDialogProps {
  formData: discountInterface;
  onOpen: () => void;
  onCancel: () => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export default function EditPromotionDialog({
  formData,
  onOpen,
  onCancel,
  onInputChange,
  onSubmit,
}: EditPromotionDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild onClick={onOpen}>
        <button className="w-full sm:w-auto px-4 py-2 text-white bg-gray-600 rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2">
          <MdEdit />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>แก้ไขโปรโมชั่น</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4 bg-white p-4 rounded-lg max-w-xl mx-auto sm:mx-0"
          onSubmit={onSubmit}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PromotionField
              label="ชื่อโปรโมชั่น"
              type="text"
              name="name"
              value={formData.name}
              onChange={onInputChange}
            />
            <PromotionField
              label="ส่วนลด"
              type="number"
              name="discountAmount"
              value={formData.discountAmount}
              onChange={onInputChange}
              min={0}
            />
          </div>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <button
                onClick={onCancel}
                type="button"
                className="px-4 py-2 text-sm text-gray-700 bg-white border rounded-lg shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                ยกเลิก
              </button>
            </DialogClose>
            <DialogClose asChild>
              <button
                type="submit"
                className="px-4 py-2 text-sm text-white bg-gray-600 rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                บันทึก
              </button>
            </DialogClose>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
