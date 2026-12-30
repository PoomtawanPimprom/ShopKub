"use client";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface SideMenuItem {
  href: string;
  label: string;
  /** Shown instead of `label` on a phone. */
  shortLabel?: string;
  icon: LucideIcon;
  className?: string;
}

interface SideMenuProps {
  label: string;
  items: SideMenuItem[];
  children?: React.ReactNode;
}

/**
 * Links between the pages of one section: a side menu on a computer, and a row
 * that scrolls sideways on smaller screens.
 */
export default function SideMenu({ label, items, children }: SideMenuProps) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLElement>(null);

  // Keeps the current page's link in view when the row is wider than the screen.
  useEffect(() => {
    const menu = menuRef.current;
    const link = menu?.querySelector<HTMLElement>('[aria-current="page"]');
    if (menu && link) {
      menu.scrollLeft =
        link.offsetLeft - (menu.clientWidth - link.offsetWidth) / 2;
    }
  }, [pathname]);

  return (
    <nav
      ref={menuRef}
      aria-label={label}
      className="relative flex gap-1 overflow-x-auto [scrollbar-width:none] -mx-4 px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:p-2 lg:border lg:rounded-xl lg:bg-white lg:dark:bg-zinc-800 lg:dark:border-zinc-700"
    >
      {children}
      {items.map(({ href, label, shortLabel, icon: Icon, className }) => {
        const isCurrent = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 min-h-[44px] px-4 rounded-full border whitespace-nowrap font-medium lg:rounded-lg lg:border-0 lg:px-3 transition-colors focus-visible:-outline-offset-2",
              isCurrent
                ? "bg-primary border-primary text-white"
                : "bg-white hover:bg-gray-100 dark:bg-zinc-800 dark:border-zinc-700 dark:hover:bg-zinc-700",
              className
            )}
          >
            <Icon aria-hidden="true" className="hidden w-5 h-5 shrink-0 lg:block" />
            {shortLabel ? (
              <>
                <span className="lg:hidden">{shortLabel}</span>
                <span className="hidden lg:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </Link>
        );
      })}
    </nav>
  );
}
