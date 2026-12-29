import { useRouter } from "next/navigation";
import { useState } from "react";
import { getErrorMessage } from "@/app/component/formErrors";
import { deleteProductById } from "@/app/service/product/service";
import { useToast } from "@/hooks/use-toast";
import ConfirmDeleteDialog from "../../../../ConfirmDeleteDialog";

type ModalDeleteprop = {
  storeId: number;
  id: number;
  name: string;
  open: boolean;
  onClose: () => void;
};

export default function ModalDelete({
  id,
  name,
  open,
  onClose,
  storeId,
}: ModalDeleteprop) {
  const router = useRouter();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProductById(id);
      toast({ variant: "success", description: "ลบสินค้าแล้ว" });
      router.push(`/store/${storeId}`);
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmDeleteDialog
      open={open}
      onClose={onClose}
      title={`ลบ ${name} ใช่ไหม`}
      description="ลูกค้าจะไม่เห็นสินค้านี้อีก คำสั่งซื้อเก่ายังอยู่"
      loading={isDeleting}
      onConfirm={handleDelete}
    />
  );
}
