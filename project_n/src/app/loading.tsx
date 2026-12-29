import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      className="flex h-screen w-full flex-col items-center justify-center gap-2 text-gray-600 dark:text-gray-400"
    >
      <Loader2 aria-hidden="true" className="h-8 w-8 animate-spin" />
      <p className="text-lg">กำลังโหลด...</p>
    </div>
  );
}
