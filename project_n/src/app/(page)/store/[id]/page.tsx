import { notFound } from "next/navigation";
import { PAGE_BACKGROUND, PAGE_WIDTH } from "@/app/component/styles";
import { storeInterface } from "@/app/interface/storeInterface";
import prisma from "@/lib/prisma/db";
import StoreHeader from "../component/StoreHeader";
import ShowProduct from "../component/ShowProduct";

export default async function StorePage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const storeId = Number(params.id) || 0;
  const store = (await prisma.store.findUnique({
    where: { id: storeId },
  })) as storeInterface | null;
  if (!store) notFound();

  return (
    <div className={PAGE_BACKGROUND}>
      <div className={`${PAGE_WIDTH} animate-appear grid gap-6 py-4 sm:gap-8 sm:py-8`}>
        <StoreHeader store={store} />
        <ShowProduct storeId={storeId} />
      </div>
    </div>
  );
}
