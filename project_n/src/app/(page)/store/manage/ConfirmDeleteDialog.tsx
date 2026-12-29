"use client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { DANGER_BUTTON, OUTLINE_BUTTON } from "@/app/component/styles";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  loading: boolean;
  onConfirm: () => void;
}

/** Asks before something is deleted. The caller closes it when that is done. */
const ConfirmDeleteDialog = ({
  open,
  onClose,
  title,
  description,
  loading,
  onConfirm,
}: Props) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-md"
        {...(!description && { "aria-describedby": undefined })}
      >
        <DialogHeader>
          <DialogTitle className="break-words pr-6 leading-snug">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-base">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={OUTLINE_BUTTON}>
            ไม่ลบ
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={DANGER_BUTTON}
          >
            {loading ? "กำลังลบ..." : "ลบ"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDeleteDialog;
