import { cn } from "@/lib/utils";
import type { Variant } from "@/hooks/use-variant";

interface OptionButtonsProps {
  legend: string;
  options: string[];
  selected: string;
  hasStock: (option: string) => boolean;
  onSelect: (option: string) => void;
}

function OptionButtons({
  legend,
  options,
  selected,
  hasStock,
  onSelect,
}: OptionButtonsProps) {
  if (options.length === 0) return null;

  return (
    <fieldset className="mt-5">
      <legend className="font-semibold">
        {legend}{" "}
        <span className="font-normal text-gray-600 dark:text-gray-400">
          {selected}
        </span>
      </legend>
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mt-2">
        {options.map((option) => {
          const isSelected = option === selected;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isSelected}
              disabled={!isSelected && !hasStock(option)}
              onClick={() => onSelect(isSelected ? "" : option)}
              className={cn(
                "min-h-[44px] min-w-0 px-1 rounded-xl border font-medium break-words press",
                "disabled:line-through disabled:text-gray-500 disabled:cursor-not-allowed",
                isSelected
                  ? "bg-primary border-primary text-white"
                  : "bg-white border-gray-300 enabled:hover:border-primary dark:bg-transparent dark:border-zinc-600 dark:enabled:hover:border-brand"
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Size and color buttons with the number of pieces left. */
export default function VariantPicker({ variant }: { variant: Variant }) {
  const { size, color, countStock } = variant;
  const isAlert = variant.isWarned || variant.isSoldOut;

  return (
    <>
      <OptionButtons
        legend="ไซส์"
        options={variant.sizes}
        selected={size}
        hasStock={(option) => countStock(option, color) > 0}
        onSelect={variant.setSize}
      />
      <OptionButtons
        legend="สี"
        options={variant.colors}
        selected={color}
        hasStock={(option) => countStock(size, option) > 0}
        onSelect={variant.setColor}
      />
      <p
        aria-live="polite"
        className={cn(
          "mt-4 min-h-[24px]",
          isAlert
            ? "text-red-600 dark:text-red-400"
            : variant.isLowStock
            ? "text-amber-700 dark:text-amber-400"
            : "text-gray-600 dark:text-gray-400"
        )}
      >
        {variant.isSoldOut ? "ของหมด" : variant.status}
      </p>
    </>
  );
}
