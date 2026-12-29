import { ImagePlus } from "lucide-react";

/** Icon and instructions displayed inside an image upload area. */
export default function UploadPrompt({ label }: { label: string }) {
  return (
    <>
      <ImagePlus
        aria-hidden="true"
        className="h-8 w-8 text-gray-500 dark:text-gray-400"
      />
      <span className="font-semibold">{label}</span>
      <span className="text-sm text-gray-600 dark:text-gray-400">
        ไฟล์ JPG, PNG หรือ WEBP
      </span>
    </>
  );
}
