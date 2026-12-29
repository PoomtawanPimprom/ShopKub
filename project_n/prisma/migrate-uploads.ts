/**
 * Copies the images that are still on Firebase into UPLOAD_DIR and points the
 * database at the copies. Nothing on Firebase is deleted. Without --apply it
 * only counts. Safe to run again: images already moved are skipped.
 */
import { appendFileSync, mkdirSync } from "fs";
import path from "path";
import { Prisma, PrismaClient } from "@prisma/client";
import { saveImage, UploadFolder } from "../src/lib/uploads/files";

const prisma = new PrismaClient();
const apply = process.argv.includes("--apply");
const LOG_FILE = path.resolve(
  process.cwd(),
  process.env.UPLOAD_DIR || "uploads",
  "migrated.jsonl"
);

const FIREBASE_PREFIX = "https://firebasestorage.googleapis.com/";
/** Picture every new account used to get; the site shows an icon instead. */
const DEFAULT_PROFILE = "/o/user-profile.png";

let found = 0;
let moved = 0;
const failures: string[] = [];

const isOnFirebase = (url: unknown): url is string =>
  typeof url === "string" && url.startsWith(FIREBASE_PREFIX);

/** Address of the copy; the same address when it was not or could not be moved. */
async function move<T>(
  url: T,
  folder: UploadFolder,
  ownerId: number | undefined,
  label: string
): Promise<T | string> {
  if (!isOnFirebase(url)) return url;
  found++;
  if (!apply) return url;
  try {
    if (!ownerId) throw new Error("no owner");
    const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`Firebase answered ${response.status}`);
    const data = Buffer.from(await response.arrayBuffer());
    const newUrl = await saveImage(folder, ownerId, data);
    if (!newUrl) throw new Error("not a JPG, PNG, WEBP or GIF image");
    appendFileSync(LOG_FILE, `${JSON.stringify({ label, url, newUrl })}\n`);
    moved++;
    return newUrl;
  } catch (error) {
    failures.push(`${label}: ${error instanceof Error ? error.message : error}`);
    return url;
  }
}

/** Moves every image of a { image1: url, image2: url, ... } column. */
async function moveAll(
  images: Prisma.JsonValue,
  folder: UploadFolder,
  ownerId: number | undefined,
  label: string
): Promise<Prisma.InputJsonObject | null> {
  if (!images || typeof images !== "object" || Array.isArray(images)) return null;
  const entries: [string, Prisma.InputJsonValue | null][] = [];
  let changed = false;
  for (const [key, value] of Object.entries(images)) {
    const newValue = await move(value, folder, ownerId, `${label} ${key}`);
    if (newValue !== value) changed = true;
    entries.push([key, newValue as Prisma.InputJsonValue | null]);
  }
  return changed ? Object.fromEntries(entries) : null;
}

const fileNameOf = (url: string | null) => url?.split("/").pop();

async function main() {
  if (apply) mkdirSync(path.dirname(LOG_FILE), { recursive: true });

  for (const { id, profile } of await prisma.user.findMany({
    select: { id: true, profile: true },
  })) {
    const newProfile =
      isOnFirebase(profile) && profile.includes(DEFAULT_PROFILE)
        ? null
        : await move(profile, "profile", id, `user ${id}`);
    if (apply && newProfile !== profile) {
      await prisma.user.update({ where: { id }, data: { profile: newProfile } });
    }
  }

  for (const store of await prisma.store.findMany()) {
    const { id, userId, imageLogoURL, imageBackgroundURL } = store;
    const logo = await move(imageLogoURL, "store", userId, `store ${id} logo`);
    if (logo !== imageLogoURL) {
      await prisma.store.update({
        where: { id },
        data: { imageLogoURL: logo, imageLogoFileName: fileNameOf(logo) },
      });
    }
    const background = await move(
      imageBackgroundURL,
      "store",
      userId,
      `store ${id} background`
    );
    if (background !== imageBackgroundURL) {
      await prisma.store.update({
        where: { id },
        data: {
          imageBackgroundURL: background,
          imageBgFileName: fileNameOf(background),
        },
      });
    }
  }

  for (const product of await prisma.product.findMany({
    select: { id: true, image: true, store: { select: { userId: true } } },
  })) {
    const { id, store } = product;
    const image = await moveAll(
      product.image,
      "products",
      store.userId,
      `product ${id}`
    );
    if (image) await prisma.product.update({ where: { id }, data: { image } });
  }

  for (const review of await prisma.review.findMany({
    select: { id: true, images: true, userId: true },
  })) {
    const { id, userId } = review;
    const images = await moveAll(review.images, "review", userId, `review ${id}`);
    if (images) await prisma.review.update({ where: { id }, data: { images } });
  }

  for (const payment of await prisma.payment.findMany({
    select: {
      id: true,
      moneySlip: true,
      OrderDetail: { select: { userId: true } },
    },
  })) {
    const { id, moneySlip, OrderDetail } = payment;
    const slip = await move(
      moneySlip,
      "slip",
      OrderDetail?.userId,
      `payment ${id}`
    );
    if (slip !== moneySlip) {
      await prisma.payment.update({ where: { id }, data: { moneySlip: slip } });
    }
  }

  console.log(
    apply
      ? `Moved ${moved} of ${found} images.`
      : `${found} images are still on Firebase. Run again with --apply to move them.`
  );
  if (failures.length > 0) {
    console.error(`Not moved, still on Firebase:\n${failures.join("\n")}`);
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
