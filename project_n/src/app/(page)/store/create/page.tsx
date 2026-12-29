"use client";

import Form from "@/app/component/Form";
import {
  FieldErrors,
  getErrorMessage,
  getFieldErrors,
} from "@/app/component/formErrors";
import {
  CARD,
  PAGE_BACKGROUND,
  PRIMARY_BUTTON,
} from "@/app/component/styles";
import { CreateStore } from "@/app/service/store/service";
import { useToast } from "@/hooks/use-toast";
import { genarateImageName } from "@/lib/firebase/firebase";
import { StoreSchema, validateWithZod } from "@/lib/zod/Schema";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import StoreDetailFields from "../component/StoreDetailFields";
import StoreImageField from "../component/StoreImageField";
import { discardStoreImages, uploadStoreImages } from "../component/storeImageStorage";
import { useStoreImages } from "../component/useStoreImages";

export default function CreateStorePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { logo, background } = useStoreImages(null);

  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState<FieldErrors | null>(null);
  const [errorBg, setErrorBg] = useState("");
  const [errorLogo, setErrorLogo] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!logo.file) {
      setErrorLogo("เลือกรูปโลโก้ร้าน");
      return;
    }
    if (!background.file) {
      setErrorBg("เลือกรูปหน้าปกร้าน");
      return;
    }

    setUploading(true);
    const fileNames = {
      logoFileName: genarateImageName(),
      backgroundFileName: genarateImageName(),
    };
    try {
      const { logoUrl, backgroundUrl } = await uploadStoreImages({
        ...fileNames,
        logo: logo.file,
        background: background.file,
      });

      const data = {
        name,
        description,
        imageLogoURL: logoUrl,
        imageLogoFileName: fileNames.logoFileName,
        imageBackgroundURL: backgroundUrl,
        imageBgFileName: fileNames.backgroundFileName,
        userId: Number(session?.user.id),
      };
      validateWithZod(StoreSchema, data);

      await CreateStore(data);

      toast({
        variant: "success",
        description: "สร้างร้านค้าแล้ว เข้าสู่ระบบอีกครั้งเพื่อเริ่มขาย",
      });
      signOut();
      router.push("/login");
    } catch (error) {
      console.error("Error creating store:", error);
      discardStoreImages(fileNames);

      const message = getErrorMessage(error);
      if (message) {
        toast({
          description: message,
          variant: "destructive",
        });
      }

      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    setErrorLogo("");
  }, [logo.file]);

  useEffect(() => {
    setErrorBg("");
  }, [background.file]);

  return (
    <div className={PAGE_BACKGROUND}>
      <div className="mx-auto w-full max-w-2xl px-4 py-4 sm:py-8">
        <div className={`${CARD} p-4 sm:p-6`}>
          <h1 className="text-2xl font-bold sm:text-3xl">สร้างร้านค้า</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            สร้างเสร็จแล้วต้องเข้าสู่ระบบใหม่หนึ่งครั้ง
          </p>
          <Form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <StoreDetailFields
              name={name}
              description={description}
              error={error}
              onNameChange={setName}
              onDescriptionChange={setDescription}
            />
            <StoreImageField
              label="โลโก้ร้าน"
              image={logo}
              required
              error={errorLogo}
              className="h-44 w-44"
            />
            <StoreImageField
              label="รูปหน้าปกร้าน"
              image={background}
              required
              error={errorBg}
              className="aspect-[2/1] w-full"
            />
            <button
              type="submit"
              disabled={uploading}
              className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}
            >
              {uploading ? "กำลังสร้าง..." : "สร้างร้านค้า"}
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
}
