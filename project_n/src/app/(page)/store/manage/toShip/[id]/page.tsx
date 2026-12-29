import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { OrderItemStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { requireStoreOwnerPage } from "../../requireStoreOwnerPage";
import StorePage from "../../StorePage";
import ShipList from "./ShipList";

export default async function toShipPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const storeId = Number(params.id);
  await requireStoreOwnerPage(storeId);
  const toShipItems = await prisma.orderItem.findMany({
    where: { storeId, orderItemStatusId: OrderItemStatusId.ToShip },
    orderBy: { id: "asc" },
    include: { product: true },
  });

  const userAddresses = await prisma.userAddress.findMany({
    where: {
      id: {
        in: toShipItems
          .map((item) => item.userAddressId)
          .filter((id) => id !== null),
      },
    },
  });

  return (
    <StorePage storeId={storeId} title="สินค้าที่ต้องจัดส่ง">
      <ShipList
        products={toShipItems as unknown as orderItemInterface[]}
        userAddress={userAddresses as userAddressInterface[]}
      />
    </StorePage>
  );
}
