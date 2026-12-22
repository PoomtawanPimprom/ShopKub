import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { storage } from "@/lib/firebase/firebase";

const logoRef = (fileName: string) => ref(storage, `store/logo/${fileName}`);
const backgroundRef = (fileName: string) =>
  ref(storage, `store/background/${fileName}`);

interface StoreImageFileNames {
  logoFileName: string;
  backgroundFileName: string;
}

interface UploadStoreImagesParams extends StoreImageFileNames {
  logo: File;
  background: File;
}

/** Uploads both store images and returns their download URLs. */
export async function uploadStoreImages({
  logo,
  logoFileName,
  background,
  backgroundFileName,
}: UploadStoreImagesParams) {
  const logoStorageRef = logoRef(logoFileName);
  const backgroundStorageRef = backgroundRef(backgroundFileName);

  await uploadBytes(backgroundStorageRef, background);
  await uploadBytes(logoStorageRef, logo);

  const logoUrl = await getDownloadURL(logoStorageRef);
  const backgroundUrl = await getDownloadURL(backgroundStorageRef);
  return { logoUrl, backgroundUrl };
}

/** Deletes both store images, rejecting if either cannot be deleted. */
export async function deleteStoreImages({
  logoFileName,
  backgroundFileName,
}: StoreImageFileNames) {
  await deleteObject(logoRef(logoFileName));
  await deleteObject(backgroundRef(backgroundFileName));
}

/**
 * Best-effort removal of images uploaded by a submit that failed. Not awaited:
 * the files may not exist yet, so failures are only logged.
 */
export function discardStoreImages({
  logoFileName,
  backgroundFileName,
}: StoreImageFileNames) {
  [logoRef(logoFileName), backgroundRef(backgroundFileName)].forEach(
    (imageRef) => {
      deleteObject(imageRef).catch((error) => {
        console.error("Error deleting store image:", error.message);
      });
    }
  );
}
