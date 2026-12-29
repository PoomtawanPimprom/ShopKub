import { productInterface } from "../interface/productInterface";
import ProductCard from "./productCard";

export default function ProductGrid({
  products,
}: {
  products: productInterface[];
}) {
  return (
    <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
