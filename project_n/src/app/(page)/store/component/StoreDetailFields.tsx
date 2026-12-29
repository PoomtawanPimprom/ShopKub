import { FieldErrors } from "@/app/component/formErrors";
import Input from "@/app/component/Input";

interface StoreDetailFieldsProps {
  name: string;
  description: string;
  error: FieldErrors | null;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
}

/** Name and description inputs shared by the create and edit store forms. */
export default function StoreDetailFields({
  name,
  description,
  error,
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
        label="ชื่อร้าน"
        type="text"
        error={error?.name}
      />
      <Input
        required={true}
        name="description"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        label="คำอธิบายร้าน"
        hint={`${description.length}/200 ตัวอักษร`}
        type="textarea"
        error={error?.description}
      />
    </>
  );
}
