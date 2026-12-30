import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export const MAX_QUANTITY = 100;

interface QuantityStepperProps {
  quantity: number;
  max?: number;
  onChange: (quantity: number) => void;
  className?: string;
}

const BUTTON =
  "grid place-items-center w-11 h-11 hover:bg-gray-100 dark:hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors";

/** Picks a quantity from 1 up to `max`. */
export default function QuantityStepper({
  quantity,
  max = MAX_QUANTITY,
  onChange,
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-gray-300 bg-white dark:border-zinc-600 dark:bg-transparent",
        className
      )}
    >
      <button
        type="button"
        aria-label="ลดจำนวน"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className={cn(BUTTON, "rounded-l-lg")}
      >
        <Minus className="w-4 h-4" />
      </button>
      <span
        aria-live="polite"
        className="w-9 text-center font-semibold tabular-nums"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label="เพิ่มจำนวน"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        className={cn(BUTTON, "rounded-r-lg")}
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
