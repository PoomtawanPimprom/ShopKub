import { ReactNode } from "react";

interface InventoryInputProps {
  label: ReactNode;
  name: string;
  value: string | number;
  placeholder: string;
  type?: string;
  onChange: (value: string) => void;
}

/** One labelled cell (quantity, size or color) of an inventory row. */
export default function InventoryInput({
  label,
  name,
  value,
  placeholder,
  type,
  onChange,
}: InventoryInputProps) {
  return (
    <div>
      {typeof label === "string" ? <p>{label}</p> : label}
      <input
        name={name}
        onChange={(e) => onChange(e.target.value)}
        value={value}
        type={type}
        className="p-2 border rounded-lg"
        placeholder={placeholder}
      />
    </div>
  );
}
