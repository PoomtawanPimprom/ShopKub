import type { Prisma } from "@prisma/client";
import { Box, Store } from "lucide-react";
import Link from "next/link";
import prisma from "@/lib/prisma/db";
import StoreBox from "./(page)/product/component/StoreBox";
import Navbar from "./component/navbar";
import ProductGrid from "./component/ProductGrid";
import ShowBanner, { Banner } from "./component/ShowBanner";
import SortSelect from "./component/SortSelect";
import WelcomeBanner from "./component/WelcomBanner";
import { OUTLINE_BUTTON, PAGE_BACKGROUND, PAGE_WIDTH } from "./component/styles";
import { productInterface } from "./interface/productInterface";
import { storeInterface } from "./interface/storeInterface";

const PRODUCT_LIMIT = 20;

// The first one is used when the address has no (known) sort.
const SORTS: {
  value: string;
  label: string;
  orderBy: Prisma.ProductOrderByWithRelationInput;
}[] = [
  { value: "popular", label: "ขายดี", orderBy: { sales: "desc" } },
  { value: "new", label: "มาใหม่", orderBy: { createdAt: "desc" } },
  { value: "cheap", label: "ราคาถูกก่อน", orderBy: { price: "asc" } },
];

const findProducts = (
  orderBy: Prisma.ProductOrderByWithRelationInput,
  take: number,
  search?: string
) =>
  prisma.product.findMany({
    where: { name: { contains: search }, deletedAt: null },
    include: { store: { select: { name: true } }, Inventory: true },
    orderBy: [orderBy, { id: "desc" }],
    take,
  }) as unknown as Promise<productInterface[]>;

async function getBanners(): Promise<Banner[]> {
  const [[newest], [bestSeller, secondSeller]] = await Promise.all([
    findProducts({ createdAt: "desc" }, 1),
    findProducts({ sales: "desc" }, 2),
  ]);
  return [
    {
      title: "ของมาใหม่",
      description: "สินค้าที่ร้านเพิ่งลงขาย",
      linkLabel: "ดูของมาใหม่",
      href: "/?sort=new#products",
      image: newest?.image?.image1,
    },
    {
      title: "ขายดี",
      description: "ของที่คนสั่งมากที่สุดใน ShopKub",
      linkLabel: "ดูของขายดี",
      href: "/?sort=popular#products",
      image: bestSeller?.image?.image1,
    },
    {
      title: "คูปองส่วนลด",
      description: "ดูโค้ดที่ใช้ได้ตอนนี้ แล้วใส่ตอนชำระเงิน",
      linkLabel: "ดูคูปอง",
      href: "/profile/discount",
      image: secondSeller?.image?.image1,
    },
  ];
}

export default async function Home(props: {
  searchParams: Promise<{ search?: string; sort?: string }>;
}) {
  const searchParams = await props.searchParams;
  const search = searchParams.search?.trim();
  const sort =
    SORTS.find(({ value }) => value === searchParams.sort) ?? SORTS[0];

  const [products, stores, banners] = await Promise.all([
    findProducts(sort.orderBy, PRODUCT_LIMIT, search),
    search
      ? (prisma.store.findMany({
          where: { name: { contains: search } },
        }) as Promise<storeInterface[]>)
      : [],
    search ? [] : getBanners(),
  ]);

  return (
    <>
      <Navbar />
      <div className={PAGE_BACKGROUND}>
        <div className={`${PAGE_WIDTH} pt-4 sm:pt-6 pb-10`}>
          {!search && (
            <>
              <WelcomeBanner />
              <ShowBanner banners={banners} />
            </>
          )}

          {stores.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-3 sm:mb-4 flex items-center gap-2 text-2xl sm:text-3xl font-bold">
                <Store aria-hidden="true" className="w-6 h-6 shrink-0" />
                ร้านค้าที่ค้นพบ
              </h2>
              <div className="grid gap-3">
                {stores.map((store) => (
                  <StoreBox store={store} key={store.id} />
                ))}
              </div>
            </section>
          )}

          <section id="products" className="scroll-mt-4">
            <div
              className={`mb-3 sm:mb-4 flex items-center justify-between gap-3 ${
                search ? "" : "mt-6 sm:mt-8"
              }`}
            >
              <h2 className="min-w-0 flex items-center gap-2 text-2xl sm:text-3xl font-bold">
                <Box aria-hidden="true" className="w-6 h-6 shrink-0" />
                {search ? "สินค้าที่ค้นพบ" : "สินค้า"}
              </h2>
              {products.length > 0 && (
                <SortSelect
                  value={sort.value}
                  options={SORTS.map(({ value, label }) => ({ value, label }))}
                />
              )}
            </div>

            {products.length > 0 ? (
              <ProductGrid key={`${sort.value} ${search}`} products={products} />
            ) : search ? (
              <div className="py-12 text-center">
                <p className="text-xl font-semibold break-words">
                  ไม่พบสินค้า “{search}”
                </p>
                <p className="mt-1 text-gray-600 dark:text-gray-400">
                  ลองพิมพ์คำสั้นลง หรือค้นหาด้วยชื่อร้าน
                </p>
                <Link href="/" className={`${OUTLINE_BUTTON} mt-4 px-5`}>
                  ดูสินค้าทั้งหมด
                </Link>
              </div>
            ) : (
              <p className="py-12 text-center text-gray-600 dark:text-gray-400">
                ยังไม่มีสินค้า
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
