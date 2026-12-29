import { useState } from "react";
import { MAX_QUANTITY } from "@/app/component/QuantityStepper";
import { inventoryInterface } from "@/app/interface/inventoryInterface";

const LOW_STOCK = 4;
const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL"];

/** From small to large: letter sizes first, then numbers and other names. */
function compareSizes(a: string, b: string): number {
  const rank = (size: string) => {
    const index = SIZE_ORDER.indexOf(size.trim().toUpperCase());
    return index === -1 ? SIZE_ORDER.length : index;
  };
  return (
    rank(a) - rank(b) || a.localeCompare(b, "th", { numeric: true })
  );
}

const uniqueValues = (values: string[]) =>
  Array.from(new Set(values.filter((value) => value)));

/** Size, color and quantity that the buyer picks from a product's inventory. */
export function useVariant(inventories: inventoryInterface[]) {
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [wantedQuantity, setQuantity] = useState(1);
  const [isWarned, setIsWarned] = useState(false);

  const sizes = uniqueValues(
    inventories.map((item) => item.size)
  ).sort(compareSizes);
  const colors = uniqueValues(inventories.map((item) => item.color));

  /** Pieces left with this size and color; an empty one means any. */
  const countStock = (wantedSize: string, wantedColor: string) =>
    inventories
      .filter(
        (item) =>
          (!wantedSize || item.size === wantedSize) &&
          (!wantedColor || item.color === wantedColor)
      )
      .reduce((sum, item) => sum + Number(item.quantity), 0);

  const missing = [
    sizes.length > 0 && !size && "ไซส์",
    colors.length > 0 && !color && "สี",
  ].filter(Boolean);
  const isComplete = missing.length === 0;
  const stock = countStock(size, color);
  const maxQuantity = isComplete ? Math.min(stock, MAX_QUANTITY) : MAX_QUANTITY;

  const status = !isComplete
    ? isWarned
      ? `เลือก${missing.join("และ")}ก่อน`
      : `เลือก${missing.join("และ")}เพื่อดูจำนวนที่เหลือ`
    : stock > 0
    ? `เหลือ ${stock} ชิ้น`
    : "ของหมด";

  return {
    size,
    color,
    sizes,
    colors,
    setSize: (value: string) => {
      setSize(value);
      setIsWarned(false);
    },
    setColor: (value: string) => {
      setColor(value);
      setIsWarned(false);
    },
    countStock,
    quantity: Math.max(1, Math.min(wantedQuantity, maxQuantity)),
    setQuantity,
    maxQuantity,
    isComplete,
    isSoldOut: isComplete ? stock <= 0 : countStock("", "") <= 0,
    isLowStock: isComplete && stock > 0 && stock < LOW_STOCK,
    isWarned: !isComplete && isWarned,
    status,
    /** Points out what is still to be chosen. */
    warn: () => setIsWarned(true),
  };
}

export type Variant = ReturnType<typeof useVariant>;
