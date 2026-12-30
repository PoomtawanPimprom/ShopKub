import { Check, ShoppingCart } from "lucide-react";

/** Icon of the add-to-cart buttons; a check mark right after adding. */
export default function CartIcon({ isAdded }: { isAdded: boolean }) {
  return isAdded ? (
    <Check aria-hidden="true" className="w-5 h-5 animate-pop" />
  ) : (
    <ShoppingCart aria-hidden="true" className="w-5 h-5" />
  );
}
