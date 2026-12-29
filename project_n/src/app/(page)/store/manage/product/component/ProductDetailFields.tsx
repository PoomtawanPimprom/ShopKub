import { FieldErrors } from "@/app/component/formErrors";
import Input from "@/app/component/Input";

interface ProductDetailFieldsProps {
  name: string;
  description: string;
  price: string;
  error: FieldErrors | null;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onPriceChange: (price: string) => void;
}

/** Name, description and price inputs of the create and edit product forms. */
export default function ProductDetailFields({
  name,
  description,
  price,
  error,
  onNameChange,
  onDescriptionChange,
  onPriceChange,
}: ProductDetailFieldsProps) {
  return (
    <div className="max-w-xl space-y-4">
      <Input
        required
        label="ชื่อสินค้า"
        name="name"
        type="text"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        error={error?.name}
      />
      <Input
        required
        label="รายละเอียดสินค้า"
        name="description"
        type="textarea"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        hint={`${description.length}/200 ตัวอักษร`}
        error={error?.description}
      />
      <Input
        required
        label="ราคา (บาท)"
        name="price"
        type="text"
        inputMode="numeric"
        className="sm:max-w-[200px]"
        value={price}
        onChange={(e) => onPriceChange(e.target.value)}
        error={error?.price}
      />
    </div>
  );
}
