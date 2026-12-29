"use client";
import Form from "@/app/component/Form";
import Input from "@/app/component/Input";
import RemoveImageButton from "@/app/component/RemoveImageButton";
import {
  CARD,
  FIELD_ERROR,
  OUTLINE_BUTTON,
  PRIMARY_BUTTON,
} from "@/app/component/styles";

import { productInterface } from "@/app/interface/productInterface";
import { createReview } from "@/app/service/review/service";
import {
  deleteUploadedImage,
  genarateImageName,
  uploadImageToFirebase,
} from "@/lib/firebase/firebase";
import { useToast } from "@/hooks/use-toast";
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { reviewSchema, validateWithZod } from "@/lib/zod/Schema";
import { ImagePlus } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";

type prop = {
  product: productInterface;
};

export default function CreateReview({ product }: prop) {
  const { data: session } = useSession();
  const router = useRouter();

  if (!session) {
    router.push(`/login`);
    return;
  }

  return (
    <CreateReviewForm product={product} userId={Number(session.user?.id)} />
  );
}

function CreateReviewForm({ product, userId }: prop & { userId: number }) {
  const router = useRouter();
  const { toast } = useToast();

  const MAX_FILES = 5;
  const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const [formData, setFormData] = useState({
    comment: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<FieldErrors | null>(null);

  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const { name, value } = e.target;
    setFormData((pre) => ({ ...pre, [name]: value }));
  };

  // Image handling
  const [images, setImages] = useState<File[]>([]);

  const validateFile = (file: File): boolean => {
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setImageError("ใช้ได้เฉพาะไฟล์ JPEG, PNG และ WEBP");
      return false;
    }

    return true;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    if (!e.target.files) return;

    const files = Array.from(e.target.files);

    // Check if adding new files would exceed the limit
    if (images.length + files.length > MAX_FILES) {
      setImageError(`ใส่ได้ไม่เกิน ${MAX_FILES} รูป`);
      return;
    }

    // Validate each file
    const validFiles = files.filter(validateFile);

    if (validFiles.length > 0) {
      setImages((prev) => [...prev, ...validFiles]);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const newImages = [...prev];
      newImages.splice(index, 1);
      return newImages;
    });
    setImageError(null);
  };

  //Submit Form
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let uploadedUrls: string[] = [];
    try {
      setLoading(true);
      setError(null);
      setImageError(null);

      //validate
      validateWithZod(reviewSchema, formData);

      //upload image into firebase
      uploadedUrls = await Promise.all(
        images.map(async (image) => {
          const { downloadURL } = await uploadImageToFirebase(
            image,
            genarateImageName(),
            "review"
          );
          return downloadURL;
        })
      );

      //prepare final data for upload to server
      const finalData = {
        comment: formData.comment,
        // { image1: url, image2: url, ... }
        images: Object.fromEntries(
          uploadedUrls.map((url, index) => [`image${index + 1}`, url])
        ),
        userId: userId,
        productId: product.id,
      };

      // Send to API
      await createReview(finalData);

      // Reset form after successful submission
      setFormData({ comment: "" });
      setImages([]);
      toast({ variant: "success", description: "ส่งรีวิวแล้ว" });
      router.refresh();
    } catch (error) {
      // deleteUploadedImage logs its own failures and never throws
      await Promise.all(
        uploadedUrls.map((url) => deleteUploadedImage("review", url))
      );
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
      else toast({ variant: "destructive", description: "ส่งรีวิวไม่สำเร็จ ลองใหม่อีกครั้ง" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h1 className="text-2xl font-bold">เขียนรีวิว</h1>
      <div className="mt-3 flex items-center gap-4">
        <img
          alt=""
          src={product.image?.image1}
          className="h-[72px] w-[72px] shrink-0 rounded-lg bg-gray-200 object-cover dark:bg-zinc-700"
        />
        <div className="min-w-0">
          <Link
            href={`/product/${product.id}`}
            className="-my-2.5 inline-block break-words py-2.5 text-lg font-semibold underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
          <p className="break-words text-gray-600 dark:text-gray-400">
            {product.store?.name}
          </p>
        </div>
      </div>
      <Form onSubmit={onSubmit} className="mt-4 space-y-4">
        <Input
          name="comment"
          label="รีวิวของคุณ"
          onChange={handleOnChange}
          type="textarea"
          value={formData.comment}
          placeholder="เช่น เนื้อผ้า ขนาด หรือการจัดส่งเป็นอย่างไร"
          hint={`${formData.comment.length}/100 ตัวอักษร`}
          error={error?.comment}
        />

        {/* Image upload section */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_FILE_TYPES.join(",")}
            multiple
            onChange={handleImageChange}
            className="hidden"
          />

          {images.length > 0 && (
            <ul className="mb-3 flex flex-wrap gap-3">
              {images.map((file, index) => (
                <li key={index} className="relative">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`รูปที่ ${index + 1}`}
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                  <RemoveImageButton
                    label={`เอารูปที่ ${index + 1} ออก`}
                    onClick={() => removeImage(index)}
                  />
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={handleClickUpload}
            disabled={images.length >= MAX_FILES}
            className={`${OUTLINE_BUTTON} px-4`}
          >
            <ImagePlus aria-hidden="true" className="h-5 w-5" />
            เพิ่มรูปภาพ ({images.length}/{MAX_FILES})
          </button>

          {imageError && <p className={FIELD_ERROR}>{imageError}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}
        >
          {loading ? "กำลังส่ง..." : "ส่งรีวิว"}
        </button>
      </Form>
    </section>
  );
}
