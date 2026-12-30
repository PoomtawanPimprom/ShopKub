"use client";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

export default function SearchInput({ className }: { className?: string }) {
  const inputId = useId();
  const router = useRouter();
  const currentSearch = useSearchParams().get("search") ?? "";
  const [search, setSearch] = useState(currentSearch);

  useEffect(() => {
    setSearch(currentSearch);
  }, [currentSearch]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = search.trim();
    if (text) {
      router.push(`/?${new URLSearchParams({ search: text })}`);
    } else if (currentSearch) {
      router.push("/");
    }
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex items-center rounded-full border-2 bg-white transition-colors focus-within:border-primary dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:border-brand",
        className
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        ค้นหาสินค้าหรือร้านค้า
      </label>
      <Search
        aria-hidden="true"
        className="ml-4 w-5 h-5 shrink-0 text-gray-500 dark:text-gray-400"
      />
      <input
        id={inputId}
        type="search"
        autoComplete="off"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="ค้นหาสินค้าหรือร้านค้า"
        className="flex-1 min-w-0 h-11 px-3 bg-transparent text-base placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none"
      />
      <button
        type="submit"
        className="h-11 px-5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
      >
        ค้นหา
      </button>
    </form>
  );
}
