"use client";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import LoadingLabel from "@/app/component/LoadingLabel";

interface Props {
  open: boolean;
  onClose: () => void;

  loading:boolean
  deleteFunc: () => void;
}

const ConfirmDeleteDialog = ({ open, onClose,loading, deleteFunc }: Props) => {
  
  const handleDelete = () =>{
    deleteFunc()
    onClose()
  }
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>คุณต้องการลบข้อมูลบัญชีนี้หรือไม่</DialogTitle>
        </DialogHeader>
        <DialogFooter>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
            >
              ยกเลิก
            </button>
            <button
              disabled={loading}
              type="button"
              onClick={handleDelete}
              className="bg-primary hover:bg-primary/80 px-4 py-2 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <LoadingLabel>กำลังทำลบ...</LoadingLabel>
              ) : (
                "ยืนยัน"
              )}
            </button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDeleteDialog;
