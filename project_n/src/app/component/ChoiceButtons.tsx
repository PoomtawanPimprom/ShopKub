import { cn } from "@/lib/utils";

interface ChoiceButtonsProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A row of buttons of which exactly one is selected. */
export default function ChoiceButtons<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceButtonsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-[44px] rounded-full border px-4 font-medium press",
              isSelected
                ? "border-primary bg-primary text-white"
                : "bg-white hover:bg-gray-100 dark:border-zinc-600 dark:bg-zinc-800 dark:hover:bg-zinc-700"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
