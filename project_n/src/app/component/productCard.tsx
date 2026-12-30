import Link from "next/link";
import { formatBaht } from "@/lib/format";
import { productInterface } from "../interface/productInterface";
import AddToCartDrawer from "./AddToCartDrawer";

interface prop {
  product: productInterface;
}

const ProductCard = ({ product }: prop) => {
  return (
    <div className="flex flex-col w-full h-full overflow-hidden rounded-lg bg-white shadow-md hover:shadow-lg transition-shadow dark:bg-zinc-800">
      <Link
        href={`/product/${product.id}`}
        className="group flex flex-col flex-1 focus-visible:-outline-offset-2"
      >
        {product.image?.image1 ? (
          <span className="block w-full aspect-square sm:aspect-auto sm:h-64 overflow-hidden">
            <img
              src={product.image.image1}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-slow motion-safe:group-hover:scale-105"
            />
          </span>
        ) : (
          <span className="w-full aspect-square sm:aspect-auto sm:h-64 bg-gray-200 dark:bg-zinc-700" />
        )}
        <span className="px-3 sm:px-4 pt-3 text-base sm:text-lg font-semibold leading-snug break-words group-hover:underline underline-offset-4">
          {product.name}
        </span>
        <span className="flex flex-wrap justify-between gap-x-2 px-3 sm:px-4 pt-1 text-sm text-gray-600 dark:text-gray-400">
          {product.store && <span>{product.store.name}</span>}
          <span>ขายแล้ว {product.sales}</span>
        </span>
      </Link>
      <div className="flex items-center justify-between gap-2 pl-3 sm:pl-4 pr-2 sm:pr-3 pt-1 pb-2 sm:pb-3">
        <span className="text-xl font-bold tabular-nums">
          {formatBaht(product.price)}
        </span>
        <AddToCartDrawer product={product} />
      </div>
    </div>
  );
};

export default ProductCard;
