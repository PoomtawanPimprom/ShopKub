"use client";
import { X } from "lucide-react";
import { useEffect } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ open, onClose, children }) => {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      // Already handled when it closed a dialog opened on top of this one.
      if (e.key === "Escape" && !e.defaultPrevented) onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  return (
    <div
      onClick={onClose}
      className={`fixed z-50 inset-0 flex justify-center items-center p-4 bg-black/40 transition-[opacity,visibility] ${
        open
          ? "visible opacity-100 duration-base [@starting-style]:opacity-0"
          : "invisible opacity-0 pointer-events-none ease-exit"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`relative max-w-full max-h-full overflow-y-auto bg-background rounded-xl shadow p-6 transition-transform ${
          open
            ? "scale-100 duration-base [@starting-style]:scale-95"
            : "scale-95 ease-exit"
        }`}
      >
        <button
          type="button"
          aria-label="ปิด"
          onClick={onClose}
          className="absolute top-2 right-2 grid place-items-center w-11 h-11 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>

        {children}
      </div>
    </div>
  );
};

export default Modal;
