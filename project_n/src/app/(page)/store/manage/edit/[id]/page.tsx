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
  deleteStoreImages,
  discardStoreImages,
  uploadStoreImages,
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

  // Storage file names of the saved images
  const [savedLogoFileName, setSavedLogoFileName] = useState<FileName>();
  const [savedBackgroundFileName, setSavedBackgroundFileName] =
    useState<FileName>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fileNames = {
      logoFileName: genarateImageName(),
      backgroundFileName: genarateImageName(),
    };

    try {
      setUploading(true);
      let logoUrl = "";
      let backgroundUrl = "";

      if (logo.file && background.file) {
        if (savedLogoFileName && savedBackgroundFileName) {
          await deleteStoreImages({
            logoFileName: savedLogoFileName,
            backgroundFileName: savedBackgroundFileName,
          });
        }
        ({ logoUrl, backgroundUrl } = await uploadStoreImages({
          ...fileNames,
          logo: logo.file,
          background: background.file,
        }));
      }

      const data = {
        name,
        description,
        imageLogoURL: logo.file ? logoUrl : "",
        imageLogoFileName: logo.file ? fileNames.logoFileName : "",
        imageBackgroundURL: background.file ? backgroundUrl : "",
        imageBgFileName: background.file ? fileNames.backgroundFileName : "",
      };
      validateWithZod(StoreSchema, data);
      await updateStoreById(storeID, data);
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

      discardStoreImages(fileNames);

      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setUploading(false);
    }
  };

  const fetchStoreDataById = async () => {
    const data: storeInterface = await getStoreByID(storeID);
    setDescription(data.description);
    setName(data.name);
    logo.setPreview(data.imageLogoURL);
    background.setPreview(data.imageBackgroundURL);
    setSavedLogoFileName(data.imageLogoFileName);
    setSavedBackgroundFileName(data.imageBgFileName);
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
          className="h-44 w-44"
        />
        <StoreImageField
          label="รูปหน้าปกร้าน"
          image={background}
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
