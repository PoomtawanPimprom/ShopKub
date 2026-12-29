"use client";
import { PRIMARY_BUTTON } from "@/app/component/styles";
import { FieldErrors } from "@/app/component/formErrors";
import { CreateProduct } from "@/app/service/product/service";
import { useToast } from "@/hooks/use-toast";
import { storage } from "@/lib/firebase/firebase";
import { productSchema, validateWithZod } from "@/lib/zod/Schema";
import {
  deleteObject,
  getDownloadURL,
  ref,
  StorageReference,
  uploadBytes,
} from "firebase/storage";
import { useMemo, useState, use } from "react";
import { v4 } from "uuid";
import StorePage from "../../../StorePage";
import { useRouter } from "next/navigation";
import InventoryRows from "../../component/InventoryRows";
import ProductDetailFields from "../../component/ProductDetailFields";
import ProductImages from "../../component/ProductImages";
import {
  createEmptyInventoryRow,
  InventoryField,
  InventoryRow,
  MAX_PRODUCT_IMAGES,
  reportProductFormError,
  TOO_MANY_IMAGES_MESSAGE,
  updateInventoryRowAt,
} from "../../component/productForm";

interface UploadedImage {
  url: string;
  ref: StorageReference; // เก็บ reference สำหรับลบ
}

const deleteProductImages = (images: UploadedImage[]) =>
  Promise.all(
    images.map(async ({ ref }) => {
      try {
        await deleteObject(ref);
      } catch (deleteError) {
        console.error("Error deleting file:", ref.fullPath, deleteError);
      }
    })
  );

const CreateProductPage = (props: { params: Promise<{ storeId: number }> }) => {
  const params = use(props.params);
  const { toast } = useToast();
  const router = useRouter();
  const storeId = params.storeId;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<FieldErrors | null>(null);

  //product
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [errorImage, setErrorImage] = useState("");
  const previews = useMemo(
    () => images.map((file) => URL.createObjectURL(file)),
    [images]
  );
  const [inventory, setInventory] = useState<InventoryRow[]>(() => [
    createEmptyInventoryRow(),
  ]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    if (images.length + files.length > MAX_PRODUCT_IMAGES) {
      setErrorImage(TOO_MANY_IMAGES_MESSAGE);
      return;
    }

    setImages((prev) => [...prev, ...files]);
    setErrorImage("");
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeInventoryRow = (index: number) => {
    setInventory((prev) => prev.filter((_, i) => i !== index));
  };

  const addInventoryRow = () => {
    setInventory((prev) => [...prev, createEmptyInventoryRow()]);
  };

  const updateInventoryRow = (
    index: number,
    field: InventoryField,
    value: string
  ) => {
    setInventory((prev) => updateInventoryRowAt(prev, index, field, value));
  };

  const uploadProductImage = async (image: File): Promise<UploadedImage> => {
    const storageRef = ref(storage, `products/${storeId}/${v4()}`);
    await uploadBytes(storageRef, image);
    const url = await getDownloadURL(storageRef);
    return { url, ref: storageRef };
  };

  const onSubmitCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    let uploadedImages: UploadedImage[] = [];
    try {
      setLoading(true);
      setError(null);
      if (images.length === 0) {
        setErrorImage("เลือกรูปสินค้าอย่างน้อย 1 รูป");
        return;
      }
      uploadedImages = await Promise.all(images.map(uploadProductImage));

      const data = {
        name,
        description,
        price,
        storeID: Number(storeId),
        // { image1: url, image2: url, ... }
        image: Object.fromEntries(
          uploadedImages.map(({ url }, index) => [`image${index + 1}`, url])
        ),
        inventory,
      };
      validateWithZod(productSchema, data);
      await CreateProduct(data);
      toast({
        variant: "success",
        description: "สร้างสินค้าแล้ว",
      });
      router.push(`/store/manage/inventory/${storeId}`);
    } catch (error) {
      await deleteProductImages(uploadedImages);

      const fieldErrors = reportProductFormError(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorePage storeId={storeId} title="สร้างสินค้า">
      <form className="mt-4 space-y-8" onSubmit={onSubmitCreateProduct}>
        <ProductDetailFields
          name={name}
          description={description}
          price={price}
          error={error}
          onNameChange={setName}
          onDescriptionChange={setDescription}
          onPriceChange={setPrice}
        />
        <InventoryRows
          rows={inventory}
          onChange={updateInventoryRow}
          onRemove={removeInventoryRow}
          onAdd={addInventoryRow}
        />
        <ProductImages
          images={previews}
          error={errorImage}
          onAdd={handleImageChange}
          onRemove={removeImage}
        />
        <button
          type="submit"
          disabled={loading}
          className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}
        >
          {loading ? "กำลังบันทึก..." : "สร้างสินค้า"}
        </button>
      </form>
    </StorePage>
  );
};

export default CreateProductPage;
