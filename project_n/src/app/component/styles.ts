/** Tailwind classes shared by the shop pages. */

/** Area behind the page content. */
export const PAGE_BACKGROUND = "min-h-screen bg-gray-50 dark:bg-background";

/** Centers the content and keeps it as wide as the navbar. */
export const PAGE_WIDTH = "max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8";

export const CARD =
  "bg-white border rounded-xl dark:bg-zinc-800 dark:border-zinc-700";

export const SECTION_TITLE = "text-xl font-bold flex items-center gap-2";

export const MUTED_TEXT = "text-gray-600 dark:text-gray-400";

export const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const OUTLINE_BUTTON =
  "inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg border border-gray-300 bg-white font-semibold hover:border-primary hover:text-brand transition-colors dark:border-zinc-600 dark:bg-transparent dark:hover:border-brand disabled:cursor-not-allowed disabled:opacity-60";

export const DANGER_BUTTON =
  "inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-red-700 text-white font-semibold hover:bg-red-800 transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const FIELD_LABEL = "block mb-1.5 font-medium";

export const FIELD_ERROR = "mt-1 text-sm text-red-700 dark:text-red-400";

export const TEXT_INPUT =
  "h-11 px-3 rounded-lg border border-gray-300 bg-white text-base dark:border-zinc-600 dark:bg-zinc-900";

/** Side menu next to the content, or above it on smaller screens. */
export const SIDE_MENU_PAGE = `${PAGE_WIDTH} py-4 sm:py-8 flex flex-col lg:flex-row gap-4 sm:gap-6 items-start`;
