import prisma from "@/lib/prisma/db";
import ProductInfoCard from "./ProductInfoCard";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

import {
  CARD,
  PAGE_BACKGROUND,
  PAGE_WIDTH,
  PRIMARY_BUTTON,
} from "@/app/component/styles";
import { favoriteInterface } from "@/app/interface/favoriteInterface";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function favoriteByUserIdPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const userId = Number(session?.user.id);
  const favoriteData = (await prisma.favorite.findMany({
    where: { userId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: {
          name: true,
          image: true,
          price: true,
          store: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  })) as favoriteInterface[];

  return (
    <div className={PAGE_BACKGROUND}>
      <div className={`${PAGE_WIDTH} animate-appear py-4 sm:py-8`}>
        <h1 className="text-2xl font-bold sm:text-3xl">สินค้าที่ชอบ</h1>
        {favoriteData.length === 0 ? (
          <div className="grid justify-items-center gap-4 py-16 text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400">
              ยังไม่มีสินค้าที่ชอบ กดรูปหัวใจในหน้าสินค้าเพื่อเก็บไว้ดูทีหลัง
            </p>
            <Link href="/" className={`${PRIMARY_BUTTON} px-5`}>
              ดูสินค้าทั้งหมด
            </Link>
          </div>
        ) : (
          <ul
            className={`${CARD} mt-4 divide-y px-4 dark:divide-zinc-700 sm:px-6`}
          >
            {favoriteData.map((item) => (
              <ProductInfoCard key={item.id} data={item} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
