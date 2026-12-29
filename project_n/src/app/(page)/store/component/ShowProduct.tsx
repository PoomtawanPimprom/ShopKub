"use client";

import { useEffect, useState } from "react";
import { getErrorMessage } from "@/app/component/formErrors";
import ProductGrid from "@/app/component/ProductGrid";
import { productInterface } from "@/app/interface/productInterface";
import { getProductsByStoreId } from "@/app/service/product/service";

interface prop {
  storeId: number;
}

const ShowProduct = ({ storeId }: prop) => {
  const [products, setProducts] = useState<productInterface[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProductsByStoreId(storeId)
      .then(setProducts)
      .catch((error) =>
        setError(getErrorMessage(error) ?? "โหลดสินค้าไม่สำเร็จ")
      );
  }, [storeId]);

  return (
    <section>
      <h2 className="mb-4 text-xl font-bold sm:text-2xl">
        สินค้าในร้าน{!!products?.length && ` ${products.length} รายการ`}
      </h2>
      {products?.length ? (
        <ProductGrid products={products} />
      ) : (
        <p
          role="status"
          className="py-12 text-center text-lg text-gray-600 dark:text-gray-400"
        >
          {error || (products ? "ร้านนี้ยังไม่มีสินค้า" : "กำลังโหลด...")}
        </p>
      )}
    </section>
  );
};

export default ShowProduct;
