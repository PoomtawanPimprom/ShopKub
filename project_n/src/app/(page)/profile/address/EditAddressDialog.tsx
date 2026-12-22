import { useEffect, useState } from "react";
import { MdEdit } from "react-icons/md";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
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
    <Dialog>
      <DialogTrigger asChild>
        <button
          className={cn(
            "sm:w-auto px-4 py-2 text-white bg-gray-600 rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2",
            classNameButton
          )}
        >
          <MdEdit />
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
