import { DialogClose } from "@/app/components/ui/dialog";
import { FieldErrors } from "@/app/component/formErrors";
import Input from "@/app/component/Input";
import {
  OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  TEXT_INPUT,
} from "@/app/component/styles";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { cn } from "@/lib/utils";
import { ThaiAddressState } from "./useThaiAddress";

export const DEFAULT_ADDRESS_STATUS_ID = 2;
export const NORMAL_ADDRESS_STATUS_ID = 1;

const LABEL_CLASS_NAME =
  "block text-sm font-medium text-gray-700 dark:text-gray-300";
const INPUT_CLASS_NAME = `${TEXT_INPUT} mt-2 block w-full`;

interface AddressFormProps {
  addressData: userAddressInterface;
  /** Dropdown state from `useThaiAddress`. */
  location: ThaiAddressState;
  error: FieldErrors | null;
  loading: boolean;
  labelClassName?: string;
  onChange: (changes: Partial<userAddressInterface>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

interface AddressTextFieldProps {
  label: string;
  name: "fullName" | "mobile" | "houseNo" | "moo" | "postalCode";
  required?: boolean;
}

interface LocationSelectProps {
  label: string;
  options: { id: number; name_th: string }[];
  value: string | number | undefined;
  labelClassName?: string;
  error?: { message: string };
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

function LocationSelect({
  label,
  options,
  value,
  labelClassName,
  error,
  onChange,
}: LocationSelectProps) {
  return (
    <>
      <div>
        <label htmlFor={label} className={cn(LABEL_CLASS_NAME, labelClassName)}>
          {label}
        </label>
        <select
          id={label}
          value={value ?? ""}
          onChange={onChange}
          className={INPUT_CLASS_NAME}
        >
          <option value="">เลือก...</option>
          {options.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name_th}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p className="text-sm text-red-500 mt-1 animate-fade-in">
          {error.message}
        </p>
      )}
    </>
  );
}

/** Address fields shared by the create and edit address dialogs. */
export default function AddressForm({
  addressData,
  location,
  error,
  loading,
  labelClassName,
  onChange,
  onSubmit,
}: AddressFormProps) {
  const renderTextField = ({ label, name, required }: AddressTextFieldProps) => (
    <div>
      <Input
        label={label}
        labelClassName={cn(LABEL_CLASS_NAME, labelClassName)}
        required={required}
        name={name}
        value={addressData[name]}
        onChange={(e) => onChange({ [name]: e.target.value })}
        inputClassName={INPUT_CLASS_NAME}
        placeholder={label}
        type=""
        error={error?.[name]}
      />
    </div>
  );

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {renderTextField({
          label: "ชื่อ-นามสกุล",
          name: "fullName",
          required: true,
        })}
        {renderTextField({
          label: "เบอร์มือถือ",
          name: "mobile",
          required: true,
        })}
        {renderTextField({
          label: "บ้านเลขที่",
          name: "houseNo",
          required: true,
        })}
        {renderTextField({ label: "หมู่", name: "moo" })}

        <LocationSelect
          label="จังหวัด"
          options={location.provinces}
          value={location.selectedProvince}
          onChange={location.handleProvinceChange}
          labelClassName={labelClassName}
          error={error?.province}
        />
        <LocationSelect
          label="อำเภอ"
          options={location.districts}
          value={location.selectedDistrict}
          onChange={location.handleDistrictChange}
          labelClassName={labelClassName}
          error={error?.district}
        />
        <LocationSelect
          label="ตำบล"
          options={location.subDistricts}
          value={location.selectedSubDistrict}
          onChange={location.handleSubDistrictChange}
          labelClassName={labelClassName}
          error={error?.subDistrict}
        />
        {renderTextField({
          label: "รหัสไปรษณีย์",
          name: "postalCode",
          required: true,
        })}

        <div>
          <label className="flex items-center gap-2 min-h-[44px]">
            <input
              type="checkbox"
              className="w-5 h-5 accent-primary"
              checked={addressData.addressStatusId === DEFAULT_ADDRESS_STATUS_ID}
              onChange={(e) =>
                onChange({
                  addressStatusId: e.target.checked
                    ? DEFAULT_ADDRESS_STATUS_ID
                    : NORMAL_ADDRESS_STATUS_ID,
                })
              }
            />
            <span>ตั้งเป็นค่าเริ่มต้น</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <DialogClose asChild>
          <button
            type="button"
            className={`${OUTLINE_BUTTON} px-5`}
          >
            ยกเลิก
          </button>
        </DialogClose>
        <div>
          <button
            disabled={loading}
            type="submit"
            className={`${PRIMARY_BUTTON} px-5`}
          >
            บันทึก
          </button>
        </div>
      </div>
    </form>
  );
}
