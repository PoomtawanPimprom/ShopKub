"use client";

import Form from "@/app/component/Form";
import {
  FieldErrors,
  getErrorMessage,
  getFieldErrors,
} from "@/app/component/formErrors";
import SubmitButtton from "@/app/component/SubmitButtton";
import { CreateStore } from "@/app/service/store/service";
import { useToast } from "@/hooks/use-toast";
import { genarateImageName } from "@/lib/firebase/firebase";
import { StoreSchema, validateWithZod } from "@/lib/zod/Schema";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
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
      setErrorLogo("กรุณาอัปโหลดรูปโลโก้ร้านค้าของคุณ");
      return;
    }
    if (!background.file) {
      setErrorBg("กรุณาอัปโหลดรูปพื้นหลังร้านค้าของคุณ");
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
        description: "สร้างร้านค้าสำเร็จ",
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
    <div className="flex px-4">
      <div className="flex flex-col h-full w-full max-w-[1200px] mt-4 p-4 mx-auto border rounded-lg">
        <h1 className="text-3xl sm:text-5xl  font-bold mb-4">สร้างร้านค้าของคุณ!</h1>
        <Form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <StoreDetailFields
              name={name}
              description={description}
              error={error}
              labelClassName="font-medium sm:font-bold"
              onNameChange={setName}
              onDescriptionChange={setDescription}
            />

            <StoreImageField
              name="logo"
              heading={
                <div className="flex text-xl font-medium sm:font-bold">
                  <p className=" mb-2">รูปโลโก้ร้านค้าของคุณ</p>
                  <span className="text-red-500 ml-1">*</span>
                </div>
              }
              hint="SVG, PNG, JPG or GIF (MAX. 120x120px)"
              image={logo}
              error={errorLogo}
              renderPreview={(src) => (
                <Image
                  src={src}
                  width={400}
                  height={400}
                  alt="Logo preview"
                  className="object-cover   rounded-lg w-[400px] h-[400px]"
                />
              )}
            />

            <StoreImageField
              name="background"
              heading={
                <div className="flex text-xl font-medium sm:font-bold">
                  <p className="">รูปพื้นหลังร้านค้าของคุณ</p>
                  <span className="text-red-500 ml-1">*</span>
                </div>
              }
              hint="SVG, PNG, JPG or GIF"
              image={background}
              error={errorBg}
              renderPreview={(src) => (
                <Image
                  src={src}
                  width={400}
                  height={400}
                  alt="Background preview"
                  className="object-cover   rounded-lg w-[400px] h-[400px]"
                />
              )}
            />
          </div>

          <div className="flex justify-end gap-4">
            <SubmitButtton
              label="สร้าง"
              labelUploading="กำลังสร้าง..."
              disabled={uploading}
            />
          </div>
        </Form>
      </div>
    </div>
  );
}
