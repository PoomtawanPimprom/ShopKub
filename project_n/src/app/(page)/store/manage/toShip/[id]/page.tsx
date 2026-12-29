import { CARD, SIDE_MENU_PAGE } from "@/app/component/styles";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { OrderItemStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";
import { requireStoreOwnerPage } from "../../requireStoreOwnerPage";
import StoreSideBar from "../../StoreSideBar";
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
    <div className={SIDE_MENU_PAGE}>
      <StoreSideBar storeId={storeId.toString()} />
      <div className={`${CARD} w-full flex-1 min-w-0 p-4 sm:p-6`}>
        <h1 className="text-2xl sm:text-3xl font-bold">สินค้าที่ต้องจัดส่ง</h1>
        <ShipList
          products={toShipItems as unknown as orderItemInterface[]}
          userAddress={userAddresses as userAddressInterface[]}
        />
      </div>
    </div>
  );
}
