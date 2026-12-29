import prisma from "@/lib/prisma/db";
import StorePage from "../../StorePage";
import { requireStoreOwnerPage } from "../../requireStoreOwnerPage";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import SalesList from "../SalesList";

export default async function HistorySalePage(props: {
  params: Promise<{ id: number }>;
}) {
  const params = await props.params;
  const storeId = Number(params.id);
  await requireStoreOwnerPage(storeId);

  const historyProduct = await prisma.orderItem.findMany({
    where: { storeId: storeId },
    select: {
      id: true,
      createdAt: true,
      size: true,
      color: true,
      quantity: true,
      unitPrice: true,
      orderItemStatus: true,
      product: {
        select: {
          image: true,
          name: true,
          price: true,
        },
      },
    },
  });

  return (
    <StorePage storeId={storeId} title="ประวัติการขาย">
      <SalesList items={historyProduct as unknown as orderItemInterface[]} />
    </StorePage>
  );
}
