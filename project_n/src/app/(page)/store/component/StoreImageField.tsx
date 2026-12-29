import Image from "next/image";
import RemoveImageButton from "@/app/component/RemoveImageButton";
import { FIELD_ERROR, FIELD_LABEL } from "@/app/component/styles";
import UploadPrompt from "@/app/component/UploadPrompt";
import { IMAGE_ACCEPT } from "@/lib/uploads/client";
import { cn } from "@/lib/utils";
import { StoreImageInput } from "./useStoreImages";

interface StoreImageFieldProps {
  label: string;
  image: StoreImageInput;
  required?: boolean;
  error?: string;
  /** Size of the upload area and of the preview. */
  className: string;
}

/** Upload area for one store image, replaced by its preview once picked. */
export default function StoreImageField({
  label,
  image,
  required,
  error,
  className,
}: StoreImageFieldProps) {
  const { inputId, file, preview, handleFileChange, handleRemove } = image;

  return (
    <div>
      <p className={FIELD_LABEL}>
        {label}
        {required && (
          <span className="ml-1 text-red-700 dark:text-red-400">*</span>
        )}
      </p>
      {!preview && file === null && (
        <label
          htmlFor={inputId}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 p-2 text-center focus-within:border-primary hover:border-primary dark:border-zinc-600 dark:focus-within:border-brand dark:hover:border-brand",
            className
          )}
        >
          <UploadPrompt label="เลือกรูป" />
          <input
            accept={IMAGE_ACCEPT}
            name={inputId}
            id={inputId}
            type="file"
            aria-label={label}
            className="sr-only"
            onChange={handleFileChange}
          />
        </label>
      )}
      {preview && (
        <div className={cn("relative", className)}>
          <Image
            src={preview}
            alt={label}
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            className="rounded-lg object-cover"
          />
          <RemoveImageButton label={`เอา${label}ออก`} onClick={handleRemove} />
        </div>
      )}
      {error && <p className={FIELD_ERROR}>{error}</p>}
    </div>
  );
}
