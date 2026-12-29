import { CARD } from "@/app/component/styles";
import { productInterface } from "@/app/interface/productInterface";

interface prop {
  product: productInterface;
}

const Description = ({ product }: prop) => {
  if (!product.description) return null;

  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h2 className="text-xl font-bold">รายละเอียดสินค้า</h2>
      <p className="mt-2 max-w-3xl whitespace-pre-line break-words leading-relaxed text-gray-700 dark:text-gray-300">
        {product.description}
      </p>
    </section>
  );
};

export default Description;
