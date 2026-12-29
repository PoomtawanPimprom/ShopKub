import {
  FieldErrors,
  getErrorMessage,
  getFieldErrors,
} from "@/app/component/formErrors";
import { toast } from "@/hooks/use-toast";

export const MAX_PRODUCT_IMAGES = 5;
export const TOO_MANY_IMAGES_MESSAGE = `ใส่ได้ไม่เกิน ${MAX_PRODUCT_IMAGES} รูป`;

/** An inventory row while it is being edited. */
export interface InventoryRow {
  id?: number;
  quantity: string;
  size: string;
  color: string;
}

export type InventoryField = "quantity" | "size" | "color";

export const createEmptyInventoryRow = (): InventoryRow => ({
  quantity: "",
  size: "",
  color: "",
});

export const updateInventoryRowAt = (
  rows: InventoryRow[],
  index: number,
  field: InventoryField,
  value: string
) => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row));

/** Shows why a submit failed and returns its field errors, if any. */
export function reportProductFormError(
  error: unknown
): FieldErrors | undefined {
  console.error("Error uploading or submitting data", error);
  const fieldErrors = getFieldErrors(error);
  const message = fieldErrors
    ? (fieldErrors.inventory?.message ??
      "ข้อมูลยังไม่ครบหรือไม่ถูกต้อง ดูข้อความสีแดงในฟอร์ม")
    : getErrorMessage(error);
  toast({
    variant: "destructive",
    description: message || "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง",
  });
  return fieldErrors;
}
