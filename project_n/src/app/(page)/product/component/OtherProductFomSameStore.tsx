import { Box } from "lucide-react";
import ProductGrid from "@/app/component/ProductGrid";
import { SECTION_TITLE } from "@/app/component/styles";
import { productInterface } from "@/app/interface/productInterface";

type prop = {
  otherProducts: productInterface[];
};

export default function OtherProductFromSameStore({ otherProducts }: prop) {
  if (otherProducts.length === 0) return null;

  return (
    <section>
      <h2 className={`${SECTION_TITLE} mb-3`}>
        <Box aria-hidden="true" className="w-5 h-5 shrink-0" />
        สินค้าจากร้านเดียวกัน
      </h2>
      <ProductGrid products={otherProducts} />
    </section>
  );
}
