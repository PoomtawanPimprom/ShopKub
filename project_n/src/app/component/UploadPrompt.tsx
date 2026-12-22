import { cn } from "@/lib/utils";

interface UploadPromptProps {
  /** Accepted formats / size limit shown on the second line. */
  hint: string;
  iconClassName?: string;
  /** Extra classes applied to both lines of text. */
  textClassName?: string;
}

/** Icon and instructions displayed inside an image upload drop area. */
export default function UploadPrompt({
  hint,
  iconClassName,
  textClassName,
}: UploadPromptProps) {
  return (
    <>
      <svg
        className={cn("w-8 h-8 mb-4 text-gray-500", iconClassName)}
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 20 16"
      >
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
        />
      </svg>
      <p className={cn("mb-2 text-sm text-gray-500", textClassName)}>
        <span className="font-semibold">Click to upload</span> or drag and drop
      </p>
      <p className={cn("text-xs text-gray-500", textClassName)}>{hint}</p>
    </>
  );
}
