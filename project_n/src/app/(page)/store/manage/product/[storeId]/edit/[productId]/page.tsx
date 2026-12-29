"use client";

import { PRIMARY_BUTTON } from "@/app/component/styles";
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
import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useMemo, useState, use } from "react";
import ModalDelete from "./ModalDelete";
import { v4 } from "uuid";
import { extractFileNameFromUrl, storage } from "@/lib/firebase/firebase";
import { deleteObject, ref, uploadBytes } from "firebase/storage";
import Form from "@/app/component/Form";
import { FieldErrors } from "@/app/component/formErrors";
import { productSchema, validateWithZod } from "@/lib/zod/Schema";
import StorePage from "../../../../StorePage";
import InventoryRows from "../../../component/InventoryRows";
import ProductDetailFields from "../../../component/ProductDetailFields";
import ProductImages from "../../../component/ProductImages";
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
  const [price, setPrice] = useState("");
  const [inventories, setInventories] = useState<InventoryRow[]>([]);
  // saved rows the user removed, deleted when the form is saved
  const [removedInventoryIds, setRemovedInventoryIds] = useState<number[]>([]);

  //image
  const [savedImages, setSavedImages] = useState<string[]>([]); // as stored in the product
  const [oldImages, setOldImages] = useState<string[]>([]); // saved images the user kept
  const [newImages, setNewImages] = useState<File[]>([]);
  const newPreviews = useMemo(
    () => newImages.map((file) => URL.createObjectURL(file)),
    [newImages]
  );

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
  const removeInventoryRow = (index: number) => {
    const { id } = inventories[index];
    if (id) setRemovedInventoryIds((prev) => [...prev, id]);
    setInventories((prev) => prev.filter((_, i) => i !== index));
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

      setError(null);
      setErrorImage("");

      const removedImages = savedImages.filter(
        (url) => !oldImages.includes(url)
      );
      const imagesChanged = newImages.length > 0 || removedImages.length > 0;
      if (imagesChanged && oldImages.length + newImages.length === 0) {
        setErrorImage("เลือกรูปสินค้าอย่างน้อย 1 รูป");
        return;
      }

      const details = { name, price: Number(price), description };
      validateWithZod(productSchema, {
        ...details,
        price,
        inventory: inventories,
      });

      if (!imagesChanged) {
        await updateProductById(ProductId, details);
      } else {
        uploadedUrls = await Promise.all(
          newImages.map((image) => uploadProductImage(image, product?.storeID))
        );

        // รวมรูปเดิมที่เก็บไว้กับรูปใหม่: { image1: url, image2: url, ... }
        const imageUrls = [...oldImages, ...uploadedUrls];
        const image = Object.fromEntries(
          imageUrls.map((url, index) => [`image${index + 1}`, url])
        );
        await updateProductById(ProductId, { ...details, image });

        // The product uses the new images from here on, so an error below must
        // not delete them, and saving again must not upload them twice.
        uploadedUrls = [];
        setSavedImages(imageUrls);
        setOldImages(imageUrls);
        setNewImages([]);
        await deleteProductImages(removedImages);
      }

      // อัปเดตข้อมูลสินค้าคงคลัง
      await Promise.all(
        removedInventoryIds.map((id) => deleteInventoryByInventoryId(id))
      );
      setRemovedInventoryIds([]);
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
        variant: "success",
        description: "บันทึกสินค้าแล้ว",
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
    setPrice(productData.price.toString());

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
    <StorePage
      storeId={params.storeId}
      title="แก้ไขสินค้า"
      action={
        <button
          type="button"
          onClick={onclickDeleteProduct}
          className="min-h-[44px] font-medium text-red-700 underline-offset-4 hover:underline dark:text-red-400"
        >
          ลบสินค้า
        </button>
      }
    >
      <Form className="mt-4 space-y-8" onSubmit={onSubmitUpdateProduct}>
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
          rows={inventories}
          onChange={updateInventoryRow}
          onRemove={removeInventoryRow}
          onAdd={addInventoryRow}
        />
        <ProductImages
          images={[...oldImages, ...newPreviews]}
          error={errorImage}
          onAdd={handleImageChange}
          onRemove={(index) =>
            index < oldImages.length
              ? removeExistingImage(index)
              : removeNewImage(index - oldImages.length)
          }
        />
        <button
          type="submit"
          disabled={loading}
          className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}
        >
          {loading ? "กำลังบันทึก..." : "บันทึก"}
        </button>
      </Form>
      <ModalDelete
        storeId={params.storeId}
        id={ProductId}
        name={name}
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
      />
    </StorePage>
  );
}
