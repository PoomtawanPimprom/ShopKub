import { User } from "lucide-react";
import { cn } from "@/lib/utils";

interface AvatarProps {
  src?: string | null;
  className?: string;
}

/** Round profile picture, or a person icon when there is none. */
export default function Avatar({ src, className }: AvatarProps) {
  const shape = cn("w-9 h-9 rounded-full shrink-0", className);
  if (src) {
    return <img src={src} alt="" className={cn(shape, "object-cover")} />;
  }
  return (
    <span
      className={cn(
        shape,
        "grid place-items-center bg-zinc-300 text-zinc-700 dark:bg-zinc-600 dark:text-zinc-200"
      )}
    >
      <User aria-hidden="true" className="w-[55%] h-[55%]" />
    </span>
  );
}
