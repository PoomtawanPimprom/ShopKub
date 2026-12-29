"use client";
import { Search } from "lucide-react";
import ChoiceButtons from "@/app/component/ChoiceButtons";
import { TEXT_INPUT } from "@/app/component/styles";

export type SortOrder = "newest" | "oldest";

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "ล่าสุด" },
  { value: "oldest", label: "เก่าสุด" },
];

/** Sorts a copy of `items` by their creation date. */
export const sortByDate = <T extends { createdAt?: Date }>(
  items: T[],
  order: SortOrder
): T[] => {
  const time = (item: T) => new Date(item.createdAt ?? 0).getTime();
  return [...items].sort((a, b) =>
    order === "newest" ? time(b) - time(a) : time(a) - time(b)
  );
};

interface ListToolbarProps {
  searchLabel: string;
  search: string;
  onSearchChange: (search: string) => void;
  sortOrder: SortOrder;
  onSortChange: (order: SortOrder) => void;
}

/** Search field and sort buttons above a list. */
export default function ListToolbar({
  searchLabel,
  search,
  onSearchChange,
  sortOrder,
  onSortChange,
}: ListToolbarProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <div className="relative w-full sm:w-72">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-gray-500 dark:text-gray-400"
        />
        <input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`${TEXT_INPUT} w-full pl-10`}
        />
      </div>
      <ChoiceButtons
        label="เรียงตามวันที่"
        options={SORT_OPTIONS}
        value={sortOrder}
        onChange={onSortChange}
      />
    </div>
  );
}
