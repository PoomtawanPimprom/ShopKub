import { FieldErrors } from "@/app/component/formErrors";
import Input from "@/app/component/Input";

interface StoreDetailFieldsProps {
  name: string;
  description: string;
  error: FieldErrors | null;
  labelClassName: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
}

/** Name and description inputs shared by the create and edit store forms. */
export default function StoreDetailFields({
  name,
  description,
  error,
  labelClassName,
  onNameChange,
  onDescriptionChange,
}: StoreDetailFieldsProps) {
  return (
    <>
      <Input
        required={true}
        name="name"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        label="ชื่อร้านค้าของคุณ"
        labelClassName={labelClassName}
        placeholder="ชื่อร้านค้า..."
        type=""
        inputClassName="w-full sm:w-96"
        error={error?.name}
      />
      <Input
        required={true}
        name="description"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        label="รายละเอียดร้าน"
        labelClassName={labelClassName}
        placeholder="รายละเอียดร้านค้า..."
        type="textarea"
        inputClassName="w-full sm:w-96"
        error={error?.description}
      />
    </>
  );
}
