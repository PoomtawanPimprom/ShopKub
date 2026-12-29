"use client";

import { SIDE_MENU_PAGE } from "@/app/component/styles";
import { productInterface } from "@/app/interface/productInterface";
import { inventoryInterface } from "@/app/interface/inventoryInterface";
import {
  deleteInventoryByInventoryId,
  getInventoriesByProductId,
  updateInventoryByInventoryId,
} from "@/app/service/inventory/service";
import {
  getProductById,
  updateProductById,
} from "@/app/service/product/service";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useState, use } from "react";
import ModalDelete from "./ModalDelete";
import { v4 } from "uuid";
import { extractFileNameFromUrl, storage } from "@/lib/firebase/firebase";
import { deleteObject, ref, uploadBytes } from "firebase/storage";
import Form from "@/app/component/Form";
import { FieldErrors } from "@/app/component/formErrors";
import Input from "@/app/component/Input";
import UploadPrompt from "@/app/component/UploadPrompt";
import { productSchema, validateWithZod } from "@/lib/zod/Schema";
import { useSession } from "next-auth/react";
import StoreSideBar from "../../../../StoreSideBar";
import AddInventoryRowButton from "../../../component/AddInventoryRowButton";
import InventoryInput from "../../../component/InventoryInput";
import RemoveImageButton from "../../../component/RemoveImageButton";
import {
  createEmptyInventoryRow,
  InventoryField,
  InventoryRow,
  MAX_PRODUCT_IMAGES,
  reportProductFormError,
  TOO_MANY_IMAGES_MESSAGE,
  updateInventoryRowAt,
} from "../../../component/productForm";

/** Uploads an image to Firebase and returns its public URL. */
const uploadProductImage = async (image: File, storeId?: number) => {
  const refPath = `products/${storeId}/${v4()}`;
  await uploadBytes(ref(storage, refPath), image);
  return `https://firebasestorage.googleapis.com/v0/b/${
    storage.app.options.storageBucket
  }/o/${encodeURIComponent(refPath)}?alt=media`;
};

// ฟังก์ชันลบรูปภาพจาก Firebase
const deleteProductImages = async (imageUrls: string[]) => {
  try {
    await Promise.all(
      imageUrls.map((imageUrl) => {
        const fileName = extractFileNameFromUrl("products", imageUrl);
        return deleteObject(ref(storage, `products/${fileName}`));
      })
    );
  } catch (error) {
    console.error("Error deleting uploaded images", error);
  }
};

export default function EditProductPage(props: {
  params: Promise<{ productId: number ,storeId:number}>;
}) {
  const { data: session } = useSession();
  const params = use(props.params);
  const ProductId = params.productId;
  const { toast } = useToast();
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<FieldErrors | null>(null);
  const [errorImage, setErrorImage] = useState("");

  //product
  const [product, setProduct] = useState<productInterface>();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [inventories, setInventories] = useState<InventoryRow[]>([]);

  //image
  const [savedImages, setSavedImages] = useState<string[]>([]); // as stored in the product
  const [oldImages, setOldImages] = useState<string[]>([]); // saved images the user kept
  const [newImages, setNewImages] = useState<File[]>([]);

  //image upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    const totalImages = oldImages.length + newImages.length + files.length;

    if (totalImages > MAX_PRODUCT_IMAGES) {
      setErrorImage(TOO_MANY_IMAGES_MESSAGE);
      return;
    }

    setNewImages((prev) => [...prev, ...files]);
    setErrorImage("");
  };

  const removeExistingImage = (index: number) => {
    setOldImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  //inventory system
  const removeInventoryRow = async (index: number, id?: number) => {
    if (index === 0) return;
    try {
      if (id) {
        await deleteInventoryByInventoryId(id);
      }
  
      setInventories((prev) => prev.filter((_, i) => i !== index));

    } catch (error) {
      console.error("Error deleting inventory:", error);
    }
  };
  

  const addInventoryRow = () => {
    setInventories((prev) => [...prev, createEmptyInventoryRow()]);
  };

  const updateInventoryRow = (
    index: number,
    field: InventoryField,
    value: string
  ) => {
    setInventories((prev) => updateInventoryRowAt(prev, index, field, value));
  };

  //sumit form
  const onSubmitUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    let uploadedUrls: string[] = [];

    try {
      setLoading(true);

      const details = { name, price, description };
      const validateProduct = (image?: Record<string, string>) =>
        validateWithZod(productSchema, {
          ...details,
          price: price.toString(),
          ...(image && { image }),
          inventory: inventories,
        });

      if (newImages.length === 0) {
        validateProduct();
        await updateProductById(ProductId, {
          ...details,
          inventory: inventories,
        });
      } else {
        // ลบรูปภาพเก่าก่อน แล้วอัปโหลดรูปใหม่ไปที่ Firebase
        await deleteProductImages(savedImages);
        uploadedUrls = await Promise.all(
          newImages.map((image) => uploadProductImage(image, product?.storeID))
        );

        // รวมข้อมูลรูปภาพใหม่กับเก่า: { image1: url, image2: url, ... }
        const image = Object.fromEntries(
          [...oldImages, ...uploadedUrls].map((url, index) => [
            `image${index + 1}`,
            url,
          ])
        );
        validateProduct(image);
        await updateProductById(ProductId, { ...details, image });
      }

      // อัปเดตข้อมูลสินค้าคงคลัง
      await Promise.all(
        inventories.map((inventory) =>
          updateInventoryByInventoryId(inventory.id!, {
            quantity: inventory.quantity,
            size: inventory.size,
            color: inventory.color,
            productId: ProductId,
          })
        )
      );
      toast({
        description: "แก้ไขสินค้าเรียบร้อยแล้ว",
      });
      fetchData();
    } catch (error) {
      await deleteProductImages(uploadedUrls);

      const fieldErrors = reportProductFormError(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  const onclickDeleteProduct = () => {
    setOpenDeleteModal(true);
  };

  const fetchData = async () => {
    const invenData: inventoryInterface[] = await getInventoriesByProductId(
      ProductId,
      ""
    );
    setInventories(
      invenData.map((item) => ({
        id: item.id,
        quantity: item.quantity.toString(),
        size: item.size,
        color: item.color,
      }))
    );

    const productData = await getProductById(ProductId);
    setProduct(productData);
    setName(productData.name);
    setDescription(productData.description);
    setPrice(productData.price);

    const imageUrls = Object.values(
      productData.image as Record<string, string>
    ).filter((url) => url);
    setOldImages(imageUrls);
    setSavedImages(imageUrls);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className={SIDE_MENU_PAGE}>
      <StoreSideBar storeId={session?.user.storeId!} />
      <div className="w-full flex-1 min-w-0">
        <div className="flex flex-col w-full border p-4 rounded-lg bg-white  dark:bg-black dark:border-gray-600 dark:border-x">
          {/* header */}
          <div className="flex justify-between p-2">
            <div className="text-3xl font-bold">
              <p>แก้ไขสินค้า</p>
            </div>
            <button
              onClick={onclickDeleteProduct}
              className="flex rounded-xl p-2 border font-bold text-white bg-red-600"
            >
              ลบสินค้า
            </button>
            <ModalDelete
              storeId={product?.store?.id}
              id={ProductId}
              open={openDeleteModal}
              onClose={() => setOpenDeleteModal(false)}
            />
          </div>
          <div className="body flex flex-col">
            <div className="flex flex-col  w-full  rounded-xl p-4">
              <Form className=" space-y-2" onSubmit={onSubmitUpdateProduct}>
                <Input
                  required={true}
                  label="ชื่อสินค้า"
                  name="name"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="โปรดระบุชื่อสินค้า..."
                  type="text"
                  value={name}
                  error={error?.name}
                />
                <Input
                  label="รายละเอียดสินค้า"
                  required={true}
                  type="textarea"
                  onChange={(e) => setDescription(e.target.value)}
                  value={description}
                  name="description"
                  placeholder="โปรดระบุรายละเอียดสินค้า"
                  error={error?.description}
                />
                <Input
                  label="ราคา"
                  required={true}
                  name="price"
                  onChange={(e) => setPrice(Number(e.target.value))}
                  value={price}
                  error={error?.price}
                  type="text"
                  placeholder="โปรดระบุราคาสินค้า"
                  inputClassName="w-64"
                />
                <div className="  space-y-2">
                  <p className="">แก้ไขสต็อกสินค้า</p>
                  {inventories.map((item, index) => (
                    <div key={index} className="flex space-x-4">
                      <InventoryInput
                        label="จำนวน"
                        name={`quantity-${index}`}
                        value={item.quantity}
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
                        placeholder="ขนาดของสินค้า"
                        onChange={(value) =>
                          updateInventoryRow(index, "size", value)
                        }
                      />
                      <InventoryInput
                        label="สี"
                        name={`color-${index}`}
                        value={item.color}
                        type="text"
                        placeholder="สีของสินค้า"
                        onChange={(value) =>
                          updateInventoryRow(index, "color", value)
                        }
                      />
                      <div className="flex items-end">
                        <button
                          type="button"
                          className="px-4 py-2 rounded-lg text-center bg-red-500 text-white"
                          onClick={() => removeInventoryRow(index, item.id)}
                        >
                          -
                        </button>
                      </div>
                    </div>
                  ))}
                  <AddInventoryRowButton onClick={addInventoryRow} />
                </div>

                <div className="space-y-2">
                  <p>รูปภาพสินค้า</p>
                  <div className="grid grid-cols-2 gap-3">
                    {oldImages.map((imageUrl, index) => (
                      <div key={`existing-${index}`} className="relative w-fit">
                        <Image
                          width={400}
                          height={400}
                          src={imageUrl}
                          alt={`Product ${index + 1}`}
                          className="w-[400px] h-[400px] object-cover rounded-lg"
                          loading="lazy"
                        />
                        <RemoveImageButton
                          onClick={() => removeExistingImage(index)}
                        />
                      </div>
                    ))}
                    {newImages.map((file, index) => (
                      <div
                        key={`new-${index}`}
                        className="relative w-fit  aspect-square"
                      >
                        <Image
                          width={400}
                          height={400}
                          src={URL.createObjectURL(file)}
                          alt={`New ${index + 1}`}
                          className="w-[400px] h-[400px] object-cover rounded-lg"
                          loading="lazy"
                        />
                        <RemoveImageButton
                          onClick={() => removeNewImage(index)}
                        />
                      </div>
                    ))}
                    {/* Upload Button */}
                    {oldImages.length + newImages.length < MAX_PRODUCT_IMAGES && (
                      <div className="flex items-center justify-center w-full">
                        <label
                          htmlFor="image-upload"
                          className="flex flex-col items-center justify-center w-full h-[369px] border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                        >
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <UploadPrompt hint="SVG, PNG, JPG or GIF (MAX. 800x800px)" />
                          </div>
                          <input
                            id="image-upload"
                            type="file"
                            multiple
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageChange}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                  {errorImage && (
                    <p className="text-red-500 text-sm mt-2">{errorImage}</p>
                  )}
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
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
