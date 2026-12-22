"use client";
import { useRouter } from "next/navigation";
import { productInterface } from "../interface/productInterface";
import AddToCartDrawer from "./AddToCartDrawer";

interface prop {
  product: productInterface;
}

const ProductCard = ({ product }: prop) => {
  const router = useRouter();

  const handleGotoProductPage = () => {
    router.push(`/product/${product.id}`);
  };

  return (
    <div className="w-full overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer flex flex-col justify-between h-full">
      {/* Image Section */}
      <div onClick={handleGotoProductPage} className="relative h-64">
        <img src={product.image!.image1} alt={product.name} className="w-full h-full object-cover" />
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow dark:bg-card dark:text-white rounded-b-lg">
        <h3 onClick={handleGotoProductPage} className="text-lg font-semibold  mb-2" >
          {product.name}
        </h3>

        <div className="mt-auto ">
          <div className="flex justify-between items-center">

            {/* Price */}
            <span className="text-xl font-bold">
              {product.price} บาท
            </span>

            {/* Action Buttons */}
            <div className="gap-2 flex">
              <AddToCartDrawer product={product} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductCard;
