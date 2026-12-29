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
import { genarateImageName } from "@/lib/firebase/firebase";
import { StoreSchema, validateWithZod } from "@/lib/zod/Schema";
import { useEffect, useState, use } from "react";
import StoreDetailFields from "../../../component/StoreDetailFields";
import StoreImageField from "../../../component/StoreImageField";
import {
  discardStoreImage,
  StoreImageFolder,
  uploadStoreImage,
} from "../../../component/storeImageStorage";
import { useStoreImages } from "../../../component/useStoreImages";
import StorePage from "../../StorePage";

type FileName = string | null | undefined;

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

  // Storage file names of the saved images
  const [savedLogoFileName, setSavedLogoFileName] = useState<FileName>();
  const [savedBackgroundFileName, setSavedBackgroundFileName] =
    useState<FileName>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // A saved image can be replaced but not left out, as when creating a store
    const logoMissing = savedLogoFileName && !logo.preview;
    const backgroundMissing = savedBackgroundFileName && !background.preview;
    setErrorLogo(logoMissing ? "เลือกรูปโลโก้ร้าน" : "");
    setErrorBg(backgroundMissing ? "เลือกรูปหน้าปกร้าน" : "");
    if (logoMissing || backgroundMissing) return;

    const uploads: { folder: StoreImageFolder; fileName: string }[] = [];
    const uploadPicked = async (
      folder: StoreImageFolder,
      file: File | null | undefined
    ) => {
      if (!file) return { url: "", fileName: "" };
      const fileName = genarateImageName();
      uploads.push({ folder, fileName });
      return { url: await uploadStoreImage(folder, fileName, file), fileName };
    };

    try {
      setUploading(true);
      validateWithZod(StoreSchema, { name, description });

      const newLogo = await uploadPicked("logo", logo.file);
      const newBackground = await uploadPicked("background", background.file);
      const store: storeInterface = await updateStoreById(storeID, {
        name,
        description,
        imageLogoURL: newLogo.url,
        imageLogoFileName: newLogo.fileName,
        imageBackgroundURL: newBackground.url,
        imageBgFileName: newBackground.fileName,
      });

      // The old files are only deleted once the store uses the new ones
      if (newLogo.fileName && savedLogoFileName) {
        discardStoreImage("logo", savedLogoFileName);
      }
      if (newBackground.fileName && savedBackgroundFileName) {
        discardStoreImage("background", savedBackgroundFileName);
      }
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

      uploads.forEach(({ folder, fileName }) =>
        discardStoreImage(folder, fileName)
      );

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
    setSavedLogoFileName(store.imageLogoFileName);
    setSavedBackgroundFileName(store.imageBgFileName);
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
