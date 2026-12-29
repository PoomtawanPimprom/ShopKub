import RemoveImageButton from "@/app/component/RemoveImageButton";
import { FIELD_ERROR } from "@/app/component/styles";
import UploadPrompt from "@/app/component/UploadPrompt";
import { IMAGE_ACCEPT } from "@/lib/uploads/client";
import { MAX_PRODUCT_IMAGES } from "./productForm";

interface ProductImagesProps {
  /** Addresses of the images, in the order they are shown. */
  images: string[];
  error?: string;
  onAdd: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (index: number) => void;
}

/** Picked images of a product and the area to add more. */
export default function ProductImages({
  images,
  error,
  onAdd,
  onRemove,
}: ProductImagesProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xl font-bold">
        รูปสินค้า {images.length}/{MAX_PRODUCT_IMAGES}
      </legend>
      <p className="text-gray-600 dark:text-gray-400">
        รูปแรกเป็นรูปที่ลูกค้าเห็นในหน้าร้าน
      </p>
      <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {images.map((src, index) => (
          <div key={src} className="relative aspect-square">
            <img
              src={src}
              alt={`รูปสินค้าที่ ${index + 1}`}
              className="h-full w-full rounded-lg object-cover"
            />
            <RemoveImageButton
              label={`เอารูปที่ ${index + 1} ออก`}
              onClick={() => onRemove(index)}
            />
          </div>
        ))}
        {images.length < MAX_PRODUCT_IMAGES && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 p-2 text-center focus-within:border-primary hover:border-primary dark:border-zinc-600 dark:focus-within:border-brand dark:hover:border-brand">
            <UploadPrompt label="เพิ่มรูป" />
            <input
              type="file"
              multiple
              accept={IMAGE_ACCEPT}
              aria-label="เพิ่มรูปสินค้า"
              className="sr-only"
              onChange={onAdd}
            />
          </label>
        )}
      </div>
      {error && <p className={FIELD_ERROR}>{error}</p>}
    </fieldset>
  );
}
