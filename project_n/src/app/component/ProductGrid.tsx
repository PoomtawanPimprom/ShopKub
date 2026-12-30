import { productInterface } from "../interface/productInterface";
import ProductCard from "./productCard";

/** The cards after this one appear together with it. */
const LAST_STAGGERED_CARD = 7;

export default function ProductGrid({
  products,
}: {
  products: productInterface[];
}) {
  return (
    <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
      {products.map((product, index) => (
        <li
          key={product.id}
          className="min-w-0 animate-appear"
          style={{
            animationDelay: `calc(var(--motion-stagger) * ${Math.min(
              index,
              LAST_STAGGERED_CARD
            )})`,
          }}
        >
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
