"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";

interface SortSelectProps {
  value: string;
  options: { value: string; label: string }[];
}

/** Changes the `sort` in the address, which the home page reads. */
export default function SortSelect({ value, options }: SortSelectProps) {
  const id = useId();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (sort: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("sort", sort);
    router.push(`/?${params}`, { scroll: false });
  };

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={id}
        className="sr-only sm:not-sr-only text-gray-600 dark:text-gray-400"
      >
        เรียงตาม
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="h-11 pl-3 pr-2 rounded-lg border border-gray-300 bg-white text-base font-medium dark:border-zinc-600 dark:bg-zinc-800"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
