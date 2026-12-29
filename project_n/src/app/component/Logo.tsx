import { cn } from "@/lib/utils";

/** The letter U of the logo: its two arm tips are eyes and its curve is a smile. */
function Smile() {
  return (
    <>
      <path
        d="M9.5 37C9.5 54 19 62.7 34 62.7S58.5 54 58.5 37"
        fill="none"
        stroke="currentColor"
        strokeWidth="17.5"
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="10.3" r="10" fill="currentColor" />
      <circle cx="58.5" cy="10.3" r="10" fill="currentColor" />
    </>
  );
}

/** ShopKub wordmark. Its size follows the font size given in `className`. */
export default function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap font-noto text-[27px] font-extrabold leading-[1.1] tracking-[-0.01em] text-[#111512] dark:text-white",
        className
      )}
    >
      SHOP
      <span className="text-brand">
        K
        <svg
          aria-hidden="true"
          viewBox="-1 0 70 71.4"
          className="ml-[0.07em] mr-[0.06em] inline-block h-[0.714em] w-[0.7em] overflow-visible align-baseline"
        >
          <Smile />
        </svg>
        B
      </span>
    </span>
  );
}

/** The smile alone on a green square, also used as the tab icon (app/icon.svg). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 160"
      className={cn("h-24 w-24 text-white", className)}
    >
      <rect width="160" height="160" rx="36" className="fill-primary" />
      <g transform="translate(34.1 30.7) scale(1.35)">
        <Smile />
      </g>
    </svg>
  );
}
