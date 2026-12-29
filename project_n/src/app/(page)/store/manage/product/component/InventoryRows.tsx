import { Plus } from "lucide-react";
import {
  FIELD_LABEL,
  OUTLINE_BUTTON,
  TEXT_INPUT,
} from "@/app/component/styles";
import { InventoryField, InventoryRow } from "./productForm";

const FIELDS: { field: InventoryField; label: string; isNumber?: boolean }[] = [
  { field: "quantity", label: "จำนวน", isNumber: true },
  { field: "size", label: "ไซส์" },
  { field: "color", label: "สี" },
];

interface InventoryRowsProps {
  rows: InventoryRow[];
  onChange: (index: number, field: InventoryField, value: string) => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
}

/** Quantity, size and color of every option of a product. */
export default function InventoryRows({
  rows,
  onChange,
  onRemove,
  onAdd,
}: InventoryRowsProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xl font-bold">จำนวนในคลัง</legend>
      <p className="text-gray-600 dark:text-gray-400">
        เว้นไซส์และสีว่างได้ ถ้าสินค้ามีแบบเดียว
      </p>
      <ul className="mt-3 grid gap-3">
        {rows.map((row, index) => (
          <li
            key={index}
            className="grid grid-cols-2 items-end gap-3 border-b pb-3 dark:border-zinc-700 sm:grid-cols-[repeat(3,minmax(0,1fr))_64px] sm:border-0 sm:pb-0"
          >
            {FIELDS.map(({ field, label, isNumber }) => {
              const id = `${field}-${index}`;
              return (
                <div key={field}>
                  <label htmlFor={id} className={FIELD_LABEL}>
                    {label}
                    {isNumber && (
                      <span className="ml-1 text-red-700 dark:text-red-400">
                        *
                      </span>
                    )}
                  </label>
                  <input
                    id={id}
                    name={id}
                    type="text"
                    inputMode={isNumber ? "numeric" : undefined}
                    value={row[field] ?? ""}
                    onChange={(e) => onChange(index, field, e.target.value)}
                    className={`${TEXT_INPUT} w-full`}
                  />
                </div>
              );
            })}
            {rows.length > 1 && (
              <button
                type="button"
                aria-label={`ลบตัวเลือกที่ ${index + 1}`}
                onClick={() => onRemove(index)}
                className={OUTLINE_BUTTON}
              >
                ลบ
              </button>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onAdd}
        className={`${OUTLINE_BUTTON} mt-3 px-4`}
      >
        <Plus aria-hidden="true" className="h-5 w-5" />
        เพิ่มตัวเลือก
      </button>
    </fieldset>
  );
}
