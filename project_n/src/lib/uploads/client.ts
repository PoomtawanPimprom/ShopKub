import { postForm, request } from "@/app/service/request";
import type { UploadFolder } from "./files";

const API_URL = "/api/uploads";

/** Value of `accept` for the file inputs. */
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/** File name at the end of an uploaded image's address. */
export const getUploadFileName = (url: string): string =>
  url.split("/").pop() ?? "";

/** Uploads an image as the logged-in user and returns its address. */
export async function uploadImage(
  folder: UploadFolder,
  image: File
): Promise<string> {
  const formData = new FormData();
  formData.append("folder", folder);
  formData.append("file", image);
  const { url } = await postForm(API_URL, "อัปโหลดรูปไม่สำเร็จ", formData);
  return url;
}

/** Uploads several images: all of them, or none when it throws. */
export async function uploadImages(
  folder: UploadFolder,
  images: File[]
): Promise<string[]> {
  const results = await Promise.allSettled(
    images.map((image) => uploadImage(folder, image))
  );
  const urls = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : []
  );
  const failure = results.find((result) => result.status === "rejected");
  if (failure) {
    await deleteUploadedImages(urls);
    throw failure.reason;
  }
  return urls;
}

/** Best-effort removal of images that are no longer used; never throws. */
export async function deleteUploadedImages(
  urls: (string | null | undefined)[]
): Promise<void> {
  await Promise.all(
    urls.map(async (url) => {
      // Images from before the move to our own disk stay where they are.
      if (!url?.startsWith("/uploads/")) return;
      try {
        await request("DELETE", API_URL, "ลบรูปไม่สำเร็จ", { url });
      } catch (error) {
        console.error("Error deleting uploaded image:", error);
      }
    })
  );
}
