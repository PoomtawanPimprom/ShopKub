import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { storage } from "@/lib/firebase/firebase";

export type StoreImageFolder = "logo" | "background";

const storeImageRef = (folder: StoreImageFolder, fileName: string) =>
  ref(storage, `store/${folder}/${fileName}`);

interface StoreImageFileNames {
  logoFileName: string;
  backgroundFileName: string;
}

interface UploadStoreImagesParams extends StoreImageFileNames {
  logo: File;
  background: File;
}

/** Uploads one store image and returns its download URL. */
export async function uploadStoreImage(
  folder: StoreImageFolder,
  fileName: string,
  image: File
) {
  const imageRef = storeImageRef(folder, fileName);
  await uploadBytes(imageRef, image);
  return getDownloadURL(imageRef);
}

/** Uploads both store images and returns their download URLs. */
export async function uploadStoreImages({
  logo,
  logoFileName,
  background,
  backgroundFileName,
}: UploadStoreImagesParams) {
  const backgroundUrl = await uploadStoreImage(
    "background",
    backgroundFileName,
    background
  );
  const logoUrl = await uploadStoreImage("logo", logoFileName, logo);
  return { logoUrl, backgroundUrl };
}

/**
 * Best-effort removal of an image that no store uses. Not awaited: the file may
 * not exist, so failures are only logged.
 */
export function discardStoreImage(folder: StoreImageFolder, fileName: string) {
  deleteObject(storeImageRef(folder, fileName)).catch((error) => {
    console.error("Error deleting store image:", error.message);
  });
}

/** Discards both images uploaded by a submit that failed. */
export function discardStoreImages({
  logoFileName,
  backgroundFileName,
}: StoreImageFileNames) {
  discardStoreImage("logo", logoFileName);
  discardStoreImage("background", backgroundFileName);
}
