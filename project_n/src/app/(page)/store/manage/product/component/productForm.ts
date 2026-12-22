import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { toast } from "@/hooks/use-toast";

export const MAX_PRODUCT_IMAGES = 5;
export const TOO_MANY_IMAGES_MESSAGE = `สามารถอัพโหลดรูปได้สูงสุด ${MAX_PRODUCT_IMAGES} รูปเท่านั้น`;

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

/** Shows the toasts for a failed submit and returns its field errors, if any. */
export function reportProductFormError(
  error: unknown
): FieldErrors | undefined {
  console.error("Error uploading or submitting data", error);
  toast({
    description:
      error instanceof Error ? error.message : "An unexpected error occurred.",
  });

  const fieldErrors = getFieldErrors(error);
  if (fieldErrors?.inventory) {
    toast({
      description:
        fieldErrors.inventory.message || String(fieldErrors.inventory),
      variant: "destructive",
    });
  }
  return fieldErrors;
}
