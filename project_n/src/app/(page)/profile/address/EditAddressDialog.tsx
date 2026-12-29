import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { OUTLINE_BUTTON } from "@/app/component/styles";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { updateUserAddress } from "@/app/service/address/service";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { userAddressSchema, validateWithZod } from "@/lib/zod/Schema";
import AddressForm from "./AddressForm";
import { useThaiAddress } from "./useThaiAddress";

interface EditAddressDialogProps {
  address: userAddressInterface;
  onAddressUpdated: () => void;
  classNameButton?: string;
}

export function EditAddressDialog({
  address,
  onAddressUpdated,
  classNameButton,
}: EditAddressDialogProps) {
  const { toast } = useToast();
  const [addressData, setAddressData] = useState<userAddressInterface>(address);
  const [error, setError] = useState<FieldErrors | null>(null);
  const [loading, setLoading] = useState(false);

  const updateAddressData = (changes: Partial<userAddressInterface>) => {
    setAddressData((prev) => ({ ...prev, ...changes }));
  };

  const location = useThaiAddress({
    onAddressChange: updateAddressData,
    clearDependentNames: true,
  });

  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = {
        fullName: addressData.fullName,
        houseNo: addressData.houseNo,
        moo: addressData.moo,
        province: addressData.province,
        district: addressData.district,
        subDistrict: addressData.subDistrict,
        postalCode: addressData.postalCode,
        mobile: addressData.mobile,
        addressStatusId: Number(addressData.addressStatusId),
      };
      validateWithZod(userAddressSchema, data);

      await updateUserAddress(addressData.id, data);
      setOpen(false);
      onAddressUpdated();
      toast({
        title: "แก้ไขที่อยู่สำเร็จ",
        variant: "success",
      });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
      toast({
        title: "แก้ไขที่อยู่ไม่สำเร็จ",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    location.loadFromAddress(address);
  }, [address]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`แก้ไขที่อยู่ของ ${address.fullName}`}
          className={cn(OUTLINE_BUTTON, "px-5", classNameButton)}
        >
          แก้ไข
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>แก้ไขที่อยู่</DialogTitle>
          <DialogDescription>แก้ไขข้อมูลที่อยู่ของคุณด้านล่าง</DialogDescription>
        </DialogHeader>
        <AddressForm
          addressData={addressData}
          location={location}
          error={error}
          loading={loading}
          onChange={updateAddressData}
          onSubmit={handleSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
