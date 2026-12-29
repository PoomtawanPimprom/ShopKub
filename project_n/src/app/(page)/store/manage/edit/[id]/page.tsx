"use client";

import { SIDE_MENU_PAGE } from "@/app/component/styles";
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
import Image from "next/image";
import { useEffect, useState, use } from "react";
import StoreDetailFields from "../../../component/StoreDetailFields";
import StoreImageField from "../../../component/StoreImageField";
import {
  deleteStoreImages,
  discardStoreImages,
  uploadStoreImages,
} from "../../../component/storeImageStorage";
import { useStoreImages } from "../../../component/useStoreImages";
import StoreSideBar from "../../StoreSideBar";

type FileName = string | null | undefined;

const UPLOAD_CLASS_NAME = "dark:hover:bg-zinc-800 dark:bg-zinc-700";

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
        description: "บันทึกข้อมูลสำเร็จ",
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
    <div className={SIDE_MENU_PAGE}>
      <StoreSideBar storeId={storeID.toString()} />
      <div className="w-full flex-1 min-w-0">
        <div className="flex flex-col w-full border p-4 rounded-lg bg-white  dark:bg-black dark:border-gray-600 dark:border-x">
          <div className="p-2">
            <div className="text-3xl font-bold">แก้ไขข้อมูล</div>
          </div>
          <div>
            <Form onSubmit={handleSubmit}>
              <div className="body h-full  px-4 pb-4">
                <div className="flex flex-col space-y-2">
                  <StoreDetailFields
                    name={name}
                    description={description}
                    error={error}
                    labelClassName="text-lg"
                    onNameChange={setName}
                    onDescriptionChange={setDescription}
                  />

                  <StoreImageField
                    name="logo"
                    heading={
                      <p className="text-lg font-bold mb-1">
                        รูปโลโก้ร้านค้าของคุณ
                      </p>
                    }
                    hint="SVG, PNG, JPG or GIF (MAX. 120x120px)"
                    image={logo}
                    required
                    uploadClassName={UPLOAD_CLASS_NAME}
                    previewClassName="w-[400px] h-[400px]"
                    renderPreview={(src) => (
                      <Image
                        src={src}
                        fill
                        priority
                        alt="Logo preview"
                        className="object-cover   rounded-lg w-[400px] h-[400px]"
                      />
                    )}
                  />

                  <StoreImageField
                    name="background"
                    heading={
                      <p className=" sm:text-lg font-bold mb-1 ">
                        รูปพื้นหลังร้านค้าของคุณ
                      </p>
                    }
                    hint="SVG, PNG, JPG or GIF"
                    image={background}
                    required
                    uploadClassName={UPLOAD_CLASS_NAME}
                    renderPreview={(src) => (
                      <Image
                        priority
                        src={src}
                        width={400}
                        height={400}
                        alt="Background preview"
                        className="rounded-lg w-[400px] h-[400px]"
                      />
                    )}
                  />

                  <div className="flex justify-end">
                    <button
                      disabled={uploading}
                      type="submit"
                      className="bg-primary px-6 py-3 font-semibold text-white duration-200 rounded-xl"
                    >
                      {uploading ? "กำลังแก้ไข..." : "แก้ไข"}
                    </button>
                  </div>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateStorePage;
