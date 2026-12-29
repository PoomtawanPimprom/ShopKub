"use client";

import { PRIMARY_BUTTON } from "@/app/component/styles";
import Form from "@/app/component/Form";
import {
  FieldErrors,
  getErrorMessage,
  getFieldErrors,
} from "@/app/component/formErrors";
import { storeInterface } from "@/app/interface/storeInterface";
import { getStoreByID, updateStoreById } from "@/app/service/store/service";
import { useToast } from "@/hooks/use-toast";
import {
  deleteUploadedImages,
  getUploadFileName,
  uploadImage,
} from "@/lib/uploads/client";
import { StoreSchema, validateWithZod } from "@/lib/zod/Schema";
import { useEffect, useState, use } from "react";
import StoreDetailFields from "../../../component/StoreDetailFields";
import StoreImageField from "../../../component/StoreImageField";
import { useStoreImages } from "../../../component/useStoreImages";
import StorePage from "../../StorePage";

type ImageUrl = string | null | undefined;

const UpdateStorePage = (props: { params: Promise<{ id: number }> }) => {
  const params = use(props.params);
  const storeID = params.id;
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // The previews start with the saved images and are replaced by picked files
  const { logo, background } = useStoreImages(undefined);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<FieldErrors | null>(null);
  const [errorLogo, setErrorLogo] = useState("");
  const [errorBg, setErrorBg] = useState("");

  // Addresses of the saved images
  const [savedLogo, setSavedLogo] = useState<ImageUrl>();
  const [savedBackground, setSavedBackground] = useState<ImageUrl>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // A saved image can be replaced but not left out, as when creating a store
    const logoMissing = savedLogo && !logo.preview;
    const backgroundMissing = savedBackground && !background.preview;
    setErrorLogo(logoMissing ? "เลือกรูปโลโก้ร้าน" : "");
    setErrorBg(backgroundMissing ? "เลือกรูปหน้าปกร้าน" : "");
    if (logoMissing || backgroundMissing) return;

    // Uploaded but not yet used by the store
    let uploads: string[] = [];
    const uploadPicked = async (file: File | null | undefined) => {
      if (!file) return "";
      const url = await uploadImage("store", file);
      uploads.push(url);
      return url;
    };

    try {
      setUploading(true);
      validateWithZod(StoreSchema, { name, description });

      const newLogo = await uploadPicked(logo.file);
      const newBackground = await uploadPicked(background.file);
      const store: storeInterface = await updateStoreById(storeID, {
        name,
        description,
        imageLogoURL: newLogo,
        imageLogoFileName: getUploadFileName(newLogo),
        imageBackgroundURL: newBackground,
        imageBgFileName: getUploadFileName(newBackground),
      });

      // The old files are only deleted once the store uses the new ones
      uploads = [];
      await deleteUploadedImages([
        newLogo && savedLogo,
        newBackground && savedBackground,
      ]);
      showStore(store);
      toast({
        variant: "success",
        description: "บันทึกข้อมูลร้านแล้ว",
      });
    } catch (error) {
      const message = getErrorMessage(error);
      if (message) {
        toast({
          description: message,
          variant: "destructive",
        });
      }

      await deleteUploadedImages(uploads);

      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setUploading(false);
    }
  };

  const showStore = (store: storeInterface) => {
    setDescription(store.description);
    setName(store.name);
    logo.showSaved(store.imageLogoURL);
    background.showSaved(store.imageBackgroundURL);
    setSavedLogo(store.imageLogoURL);
    setSavedBackground(store.imageBackgroundURL);
  };

  const fetchStoreDataById = async () => {
    showStore(await getStoreByID(storeID));
  };

  useEffect(() => {
    fetchStoreDataById();
  }, []);

  return (
    <StorePage storeId={storeID} title="แก้ไขรายละเอียดร้านค้า">
      <Form onSubmit={handleSubmit} className="mt-4 max-w-xl space-y-4">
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
          error={errorLogo}
          className="h-44 w-44"
        />
        <StoreImageField
          label="รูปหน้าปกร้าน"
          image={background}
          error={errorBg}
          className="aspect-[2/1] w-full"
        />
        <button
          type="submit"
          disabled={uploading}
          className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}
        >
          {uploading ? "กำลังบันทึก..." : "บันทึก"}
        </button>
      </Form>
    </StorePage>
  );
};

export default UpdateStorePage;
