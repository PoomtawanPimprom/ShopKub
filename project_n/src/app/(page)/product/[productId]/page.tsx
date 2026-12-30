import { notFound } from "next/navigation";
import { PAGE_BACKGROUND, PAGE_WIDTH } from "@/app/component/styles";
import { inventoryInterface } from "@/app/interface/inventoryInterface";
import { productInterface } from "@/app/interface/productInterface";
import { reivewInterface } from "@/app/interface/reviewInterface";
import prisma from "@/lib/prisma/db";
import Description from "../component/Desription";
import OtherProductFromSameStore from "../component/OtherProductFomSameStore";
import ProductImage from "../component/ProductImage";
import ReviewBox from "../component/ReviewBox";
import SelectToCart from "../component/SelectToCart";
import StoreBox from "../component/StoreBox";

const ProductByIdPage = async (props: {
  params: Promise<{ productId: string }>;
}) => {
  const params = await props.params;
  const productId = Number(params.productId);
  if (!Number.isInteger(productId)) notFound();

  const product = (await prisma.product.findUnique({
    where: { id: productId, deletedAt: null },
    include: { store: true },
  })) as productInterface | null;
  if (!product) notFound();

  const [inventories, reviews, otherProducts] = await Promise.all([
    prisma.inventory.findMany({ where: { productID: productId } }),
    prisma.review.findMany({
      where: { productId },
      include: { user: { select: { name: true, profile: true } } },
    }),
    prisma.product.findMany({
      where: {
        storeID: product.storeID,
        deletedAt: null,
        id: { not: productId },
      },
      include: { Inventory: true },
    }),
  ]);

  return (
    <div className={PAGE_BACKGROUND}>
      <div className={`${PAGE_WIDTH} animate-appear py-4 sm:py-6 grid gap-4 sm:gap-6`}>
        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 items-start">
          <ProductImage product={product} />
          <div className="grid gap-4 sm:gap-6 min-w-0">
            <SelectToCart
              product={product}
              inventory={inventories as inventoryInterface[]}
              productId={productId}
            />
            <Description product={product} />
          </div>
        </div>
        <StoreBox store={product.store!} />
        <ReviewBox reviews={reviews as unknown as reivewInterface[]} />
        <OtherProductFromSameStore
          otherProducts={otherProducts as unknown as productInterface[]}
        />
      </div>
    </div>
  );
};

export default ProductByIdPage;
