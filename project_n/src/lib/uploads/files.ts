import { randomUUID } from "crypto";
import { mkdir, readFile, rm, writeFile } from "fs/promises";
import path from "path";

// Server only. Also used by prisma/migrate-uploads.ts, so no "@/" imports here.

export const UPLOAD_FOLDERS = [
  "profile",
  "store",
  "products",
  "review",
  "slip",
] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const isUploadFolder = (value: unknown): value is UploadFolder =>
  UPLOAD_FOLDERS.includes(value as UploadFolder);

const URL_PREFIX = "/uploads/";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export interface StoredFile {
  folder: UploadFolder;
  /** User the file belongs to. */
  ownerId: number;
  fileName: string;
}

/** Folder that holds the uploads; mount a disk here to keep them. */
const getUploadRoot = () =>
  path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");

const getFilePath = ({ folder, ownerId, fileName }: StoredFile) =>
  path.join(getUploadRoot(), folder, String(ownerId), fileName);

/** File extension told by the content itself; the name and type sent can lie. */
function detectExtension(data: Buffer): string | null {
  const text = (start: number, end: number) =>
    data.toString("latin1", start, end);
  if (text(0, 3) === "\xff\xd8\xff") return "jpg";
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (/^GIF8[79]a$/.test(text(0, 6))) return "gif";
  return null;
}

/** Saves an image and returns its address, or null when it is not an image. */
export async function saveImage(
  folder: UploadFolder,
  ownerId: number,
  data: Buffer
): Promise<string | null> {
  const extension = detectExtension(data);
  if (!extension) return null;

  const fileName = `${randomUUID()}.${extension}`;
  const filePath = getFilePath({ folder, ownerId, fileName });
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, data, { flag: "wx" });
  return `${URL_PREFIX}${folder}/${ownerId}/${fileName}`;
}

/**
 * The stored file behind an address made by `saveImage`, or null for anything
 * else. Only names of that exact form pass, so a path cannot leave the folder.
 */
export function parseUploadUrl(url: unknown): StoredFile | null {
  const match =
    typeof url === "string" &&
    /^\/uploads\/([a-z]+)\/(\d+)\/([0-9a-f-]{36}\.(?:jpg|png|webp|gif))$/.exec(
      url
    );
  if (!match || !isUploadFolder(match[1])) return null;
  return { folder: match[1], ownerId: Number(match[2]), fileName: match[3] };
}

/** Content and type of a stored file, or null when it does not exist. */
export async function readStoredFile(file: StoredFile) {
  try {
    const data = await readFile(getFilePath(file));
    const extension = path.extname(file.fileName).slice(1);
    return { data, contentType: CONTENT_TYPES[extension] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Deletes a stored file; one that is already gone is fine. */
export const deleteStoredFile = (file: StoredFile) =>
  rm(getFilePath(file), { force: true });
