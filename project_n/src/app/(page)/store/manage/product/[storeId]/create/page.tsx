"use client";
import { SIDE_MENU_PAGE } from "@/app/component/styles";
import { FieldErrors } from "@/app/component/formErrors";
import Input from "@/app/component/Input";
import UploadPrompt from "@/app/component/UploadPrompt";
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
import { useState, use } from "react";
import { v4 } from "uuid";
import StoreSideBar from "../../../StoreSideBar";
import { useRouter } from "next/navigation";
import AddInventoryRowButton from "../../component/AddInventoryRowButton";
import InventoryInput from "../../component/InventoryInput";
import RemoveImageButton from "../../component/RemoveImageButton";
import {
  createEmptyInventoryRow,
  InventoryField,
  InventoryRow,
  MAX_PRODUCT_IMAGES,
  reportProductFormError,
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
  const [inventory, setInventory] = useState<InventoryRow[]>(() => [
    createEmptyInventoryRow(),
  ]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    if (images.length + files.length > MAX_PRODUCT_IMAGES) return;

    setImages((prev) => [...prev, ...files]);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeInventoryRow = (index: number) => {
    if (index === 0) return;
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
      if (images.length === 0) throw new Error("กรุณาเลือกรูปสินค้า");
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
        description: "สร้างสินค้าเรียบร้อยแล้ว",
      });
    } catch (error) {
      await deleteProductImages(uploadedImages);

      const fieldErrors = reportProductFormError(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setLoading(false);
      router.push(`/store/manage/inventory/${storeId}`);
    }
  };

  return (
    <div className={SIDE_MENU_PAGE}>
      <StoreSideBar storeId={storeId.toString()} />
      <div className="w-full flex-1 min-w-0">
        <div className="flex flex-col w-full border p-4 rounded-lg bg-white  dark:bg-black dark:border-gray-600 dark:border-x">
          <div className="p-2">
            <div className="text-3xl font-bold">
              <p>เพิ่มสินค้า</p>
            </div>
          </div>
          <div className="flex w-full p-2">
            <div className="flex flex-col w-full">
              <form className="space-y-2" onSubmit={onSubmitCreateProduct}>
                <Input
                  labelClassName="text-lg"
                  required={true}
                  label="ชื่อสินค้า"
                  name="name"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="โปรดระบุชื่อสินค้า..."
                  inputClassName="w-full sm:w-96"
                  type="text"
                  value={name}
                  error={error?.name}
                />
                <Input
                  labelClassName="text-lg"
                  label="รายละเอียดสินค้า"
                  required={true}
                  type="textarea"
                  onChange={(e) => setDescription(e.target.value)}
                  value={description}
                  name="description"
                  placeholder="โปรดระบุรายละเอียดสินค้า"
                  inputClassName="w-full sm:w-96"
                  error={error?.description}
                />
                <Input
                  labelClassName="text-lg"
                  inputClassName="w-full sm:w-96"
                  label="ราคา"
                  required={true}
                  name="price"
                  onChange={(e) => setPrice(e.target.value)}
                  value={price}
                  error={error?.price}
                  type="text"
                  placeholder="โปรดระบุราคาสินค้า"
                />
                {/* input inventory */}
                <div className="space-y-2 flex flex-col">
                  <p className="font-bold text-2xl">สินค้าในสต็อก</p>
                  {inventory.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col lg:flex-row gap-4"
                    >
                      <InventoryInput
                        label={
                          <div className="flex">
                            <p>จำนวน</p>
                            <p className="text-red-500">*</p>
                          </div>
                        }
                        name={`quantity-${index}`}
                        value={item.quantity}
                        type=""
                        placeholder="จำนวนสินค้า"
                        onChange={(value) =>
                          updateInventoryRow(index, "quantity", value)
                        }
                      />
                      <InventoryInput
                        label="ไซต์"
                        name={`size-${index}`}
                        value={item.size}
                        type="text"
                        placeholder="ขนาดสินค้า"
                        onChange={(value) =>
                          updateInventoryRow(index, "size", value)
                        }
                      />
                      <InventoryInput
                        label="สี"
                        name={`color-${index}`}
                        value={item.color}
                        type="text"
                        placeholder="สีสินค้า"
                        onChange={(value) =>
                          updateInventoryRow(index, "color", value)
                        }
                      />
                      <div className="flex items-end">
                        <div className="flex rounded-lg">
                          <button
                            type="button"
                            className="px-4 py-2  rounded-lg  text-center bg-red text-accent-foreground bg-red-500"
                            onClick={() => removeInventoryRow(index)}
                          >
                            -
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <AddInventoryRowButton onClick={addInventoryRow} />
                </div>

                {/* input image */}
                <div className="space-y-2">
                  <p className="text-xl font-bold">รูปสินค้า</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2  lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {images.map((file, index) => (
                      <div key={index} className="relative aspect-square">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <RemoveImageButton onClick={() => removeImage(index)} />
                      </div>
                    ))}
                    {images.length < MAX_PRODUCT_IMAGES && (
                      <div className="flex items-center justify-center w-full">
                        <label
                          htmlFor="image-logo"
                          className="flex flex-col items-center justify-center w-full h-[369px] border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-zinc-800 dark:bg-zinc-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 "
                        >
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <UploadPrompt
                              hint="SVG, PNG, JPG or GIF (MAX. 120x120px)"
                              iconClassName="dark:text-zinc-400"
                              textClassName="hidden sm:block dark:text-gray-400"
                            />
                          </div>
                          <input
                            required
                            multiple
                            accept="image/*"
                            name="image-logo"
                            id="image-logo"
                            type="file"
                            className="absolute opacity-0 -z-10"
                            onChange={handleImageChange}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex px-4 py-2 bg-primary rounded-xl text-white  font-bold"
                  >
                    {loading ? "กำลังบันทึก" : "บันทึก"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateProductPage;
