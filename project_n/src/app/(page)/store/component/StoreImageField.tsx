import { ReactNode } from "react";
import { IoMdClose } from "react-icons/io";
import UploadPrompt from "@/app/component/UploadPrompt";
import { cn } from "@/lib/utils";
import { StoreImageInput } from "./useStoreImages";

interface StoreImageFieldProps {
  /** Used in the accessible label of the remove button. */
  name: "logo" | "background";
  heading: ReactNode;
  hint: string;
  image: StoreImageInput;
  required?: boolean;
  error?: string;
  uploadClassName?: string;
  previewClassName?: string;
  renderPreview: (src: string) => ReactNode;
}

/** Upload area for one store image, replaced by its preview once picked. */
export default function StoreImageField({
  name,
  heading,
  hint,
  image,
  required,
  error,
  uploadClassName,
  previewClassName,
  renderPreview,
}: StoreImageFieldProps) {
  const { inputId, file, preview, handleFileChange, handleRemove } = image;

  return (
    <div>
      {heading}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {!preview && file === null && (
          <div className="flex items-start justify-start w-full">
            <label
              htmlFor={inputId}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full md:h-[400px] md:w-[400px] border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors duration-200",
                uploadClassName
              )}
            >
              <div className="flex flex-col h-[400px] w-[400px] items-center justify-center pt-5 pb-6">
                <UploadPrompt hint={hint} textClassName="hidden sm:block" />
              </div>
              <input
                required={required}
                accept="image/*"
                name={inputId}
                id={inputId}
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>
        )}
        {preview && (
          <div className="flex items-start justify-start">
            <div className={cn("flex relative", previewClassName)}>
              {renderPreview(preview)}
              <button
                type="button"
                onClick={handleRemove}
                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-200"
                aria-label={`Remove ${name} image`}
              >
                <IoMdClose size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500 mt-1 animate-fade-in">{error}</p>
      )}
    </div>
  );
}
