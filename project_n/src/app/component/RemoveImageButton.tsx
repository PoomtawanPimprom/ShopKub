import { X } from "lucide-react";

interface RemoveImageButtonProps {
  label: string;
  onClick: () => void;
}

/** Sits on the top right corner of a picked image. */
export default function RemoveImageButton({
  label,
  onClick,
}: RemoveImageButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group absolute -right-3 -top-3 grid h-11 w-11 place-items-center rounded-full"
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-red-700 text-white group-hover:bg-red-800">
        <X aria-hidden="true" className="h-4 w-4" />
      </span>
    </button>
  );
}
