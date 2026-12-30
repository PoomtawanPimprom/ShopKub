import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { PAGE_BACKGROUND, PAGE_WIDTH } from "@/app/component/styles";
import { orderDetailInterface } from "@/app/interface/orderDetailInterface";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { authOptions } from "@/lib/authOptions";
import { AddressStatusId, OrderStatusId } from "@/lib/constants";
import { getUnitPrice } from "@/lib/orderPrice";
import prisma from "@/lib/prisma/db";
import Payment from "../payment/Payment";
import ProductCart from "../productcart/ProductCart";
import SelectAddress from "../selectAddress/SelectAddress";

export default async function PaymentPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const params = await props.params;

  if (!session) {
    redirect("/login");
  }
  const userId = Number(session.user.id);

  const [addresses, orderDetail] = await Promise.all([
    prisma.userAddress.findMany({ where: { userId } }) as Promise<
      userAddressInterface[]
    >,
    prisma.orderDetail.findFirst({
      where: {
        id: Number(params.id),
        userId,
        orderStatusId: OrderStatusId.InProgress,
      },
      include: { transport: true, discount: true },
    }) as Promise<orderDetailInterface | null>,
  ]);

  if (!orderDetail) {
    redirect("/");
  }

  const orderItems = (await prisma.orderItem.findMany({
    where: { orderDetailId: orderDetail.id },
    include: { product: true },
  })) as orderItemInterface[];

  const defaultAddress = addresses.find(
    (address) => address.addressStatusId === AddressStatusId.Default
  );

  return (
    <div className={PAGE_BACKGROUND}>
      <div className={`${PAGE_WIDTH} animate-appear py-4 sm:py-8`}>
        <h1 className="text-2xl sm:text-3xl font-bold">ชำระเงิน</h1>
        <div className="grid lg:grid-cols-5 gap-4 sm:gap-6 mt-4 items-start">
          <div className="lg:col-span-3 min-w-0 grid gap-4">
            <SelectAddress
              userId={userId}
              addresses={addresses}
              defaultAddress={defaultAddress}
            />
            <ProductCart
              discount={orderDetail.discount}
              orderItems={orderItems}
              orderDetail={orderDetail}
            />
          </div>
          <div className="lg:col-span-2 min-w-0 lg:sticky lg:top-6">
            <Payment
              orderDetailId={orderDetail.id}
              hasAddress={!!defaultAddress}
              itemsPrice={orderItems.reduce(
                (sum, item) => sum + item.quantity * getUnitPrice(item),
                0
              )}
              shippingPrice={orderDetail.transport?.transportPrice ?? 0}
              discountAmount={orderDetail.discount?.discountAmount ?? 0}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
