"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const LABEL = "สลับธีมสว่างและธีมมืด";

export function useSwitchTheme() {
  const { resolvedTheme, setTheme } = useTheme();
  return () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
}

export default function SwitchTheme({ className }: { className?: string }) {
  const switchTheme = useSwitchTheme();

  return (
    <button
      type="button"
      aria-label={LABEL}
      title={LABEL}
      onClick={switchTheme}
      className={cn(
        "grid place-items-center w-11 h-11 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 press",
        className
      )}
    >
      <Sun className="hidden w-6 h-6 dark:block" />
      <Moon className="w-6 h-6 dark:hidden" />
    </button>
  );
}
