import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { createAddress } from "@/app/service/address/service";
import { cn } from "@/lib/utils";
import { userAddressSchema, validateWithZod } from "@/lib/zod/Schema";
import AddressForm, { NORMAL_ADDRESS_STATUS_ID } from "./AddressForm";
import { useThaiAddress } from "./useThaiAddress";

interface CreateAddressDialogProps {
  classNameButton?: string;
  onAddressCreated: () => void;
  userId: number;
}

const createEmptyAddress = (userId: number): userAddressInterface => ({
  id: 0,
  fullName: "",
  houseNo: "",
  moo: "",
  province: "",
  district: "",
  subDistrict: "",
  postalCode: "",
  mobile: "",
  userId,
  addressStatusId: NORMAL_ADDRESS_STATUS_ID,
});

export function CreateAddressDialog({
  onAddressCreated,
  userId,
  classNameButton,
}: CreateAddressDialogProps) {
  const router = useRouter();
  const [addressData, setAddressData] = useState(() =>
    createEmptyAddress(userId)
  );
  const [error, setError] = useState<FieldErrors | null>(null);
  const [loading, setLoading] = useState(false);

  const updateAddressData = (changes: Partial<userAddressInterface>) => {
    setAddressData((prev) => ({ ...prev, ...changes }));
  };

  const location = useThaiAddress({
    onAddressChange: updateAddressData,
    clearDependentNames: false,
  });

  const resetForm = () => {
    setAddressData(createEmptyAddress(userId));
    location.clearSelection();
  };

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
        userId,
        addressStatusId: Number(addressData.addressStatusId),
      };
      validateWithZod(userAddressSchema, data);

      await createAddress(data);
      router.refresh();
      onAddressCreated();
      resetForm();
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    location.loadProvinces();
  }, []);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          onClick={resetForm}
          className={cn(
            "w-full sm:w-auto px-4 py-2 text-white bg-gray-600 rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2",
            classNameButton
          )}
        >
          + เพิ่มที่อยู่
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>เพิ่มที่อยู่</DialogTitle>
          <DialogDescription>
            สร้างข้อมูลที่อยู่ใหม่ของคุณด้านล่าง
          </DialogDescription>
        </DialogHeader>
        <AddressForm
          addressData={addressData}
          location={location}
          error={error}
          loading={loading}
          labelClassName="dark:text-white"
          onChange={updateAddressData}
          onSubmit={handleSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
