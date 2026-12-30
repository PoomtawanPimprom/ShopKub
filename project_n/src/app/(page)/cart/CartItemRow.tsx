import { Trash2 } from "lucide-react";
import Link from "next/link";
import QuantityStepper, {
  MAX_QUANTITY,
} from "@/app/component/QuantityStepper";
import { OUTLINE_BUTTON } from "@/app/component/styles";
import { cartItemInterface } from "@/app/interface/cartItemInterface";
import { formatBaht, formatVariant } from "@/lib/format";

/** Pieces in stock with the size and color of this cart item. */
export const getStock = (cart: cartItemInterface): number => {
  const inventory = cart.product?.Inventory || [];
  const match = inventory.find(
    (inv) =>
      (inv.size || "") === (cart.size || "") &&
      (inv.color || "") === (cart.color || "")
  );
  return Number(match?.quantity ?? 0);
};

interface CartItemRowProps {
  cart: cartItemInterface;
  selected: boolean;
  onToggleSelect: () => void;
  onQuantityChange: (quantity: number) => void;
  onDelete: () => void;
}

export default function CartItemRow({
  cart,
  selected,
  onToggleSelect,
  onQuantityChange,
  onDelete,
}: CartItemRowProps) {
  const { product, quantity } = cart;
  const price = product?.price || 0;
  const stock = getStock(cart);
  const details = [
    formatVariant(cart),
    quantity > 1 && `ชิ้นละ ${formatBaht(price)}`,
  ].filter(Boolean);

  return (
    <li className="flex gap-3 sm:gap-4 py-3">
      <label className="flex items-center self-stretch -ml-2 px-2 cursor-pointer">
        <span className="sr-only">เลือก {product?.name}</span>
        <input
          type="checkbox"
          className="w-5 h-5 accent-primary"
          checked={selected}
          onChange={onToggleSelect}
        />
      </label>
      <img
        src={product?.image?.image1}
        alt=""
        className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg object-cover bg-gray-200 dark:bg-zinc-700"
      />
      <div className="flex-1 min-w-0 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="order-1 flex-1 min-w-0">
          <Link
            href={`/product/${cart.productId}`}
            className="font-semibold text-base sm:text-lg leading-snug break-words hover:underline underline-offset-4"
          >
            {product?.name}
          </Link>
          {details.map((detail) => (
            <p
              key={detail as string}
              className="text-sm sm:text-base text-gray-600 dark:text-gray-400"
            >
              {detail}
            </p>
          ))}
          {quantity > stock && (
            <p className="text-sm sm:text-base text-red-600 dark:text-red-400">
              เหลือ {stock} ชิ้น ลดจำนวนก่อนสั่ง
            </p>
          )}
        </div>
        <div className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-between gap-1">
          <QuantityStepper
            quantity={quantity}
            max={Math.min(stock, MAX_QUANTITY)}
            onChange={onQuantityChange}
          />
          <button
            type="button"
            aria-label={`ลบ ${product?.name}`}
            onClick={onDelete}
            className="grid place-items-center w-11 h-11 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-zinc-700 press"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
        <p className="order-2 sm:order-3 sm:min-h-[44px] sm:w-24 flex items-center justify-end font-bold text-lg tabular-nums">
          {formatBaht(price * quantity)}
        </p>
      </div>
    </li>
  );
}

interface SoldOutItemRowProps {
  cart: cartItemInterface;
  onDelete: () => void;
}

export function SoldOutItemRow({ cart, onDelete }: SoldOutItemRowProps) {
  const variantName = formatVariant(cart);

  return (
    <li className="flex items-center gap-3 sm:gap-4 py-3">
      <img
        src={cart.product?.image?.image1}
        alt=""
        className="w-20 h-20 shrink-0 rounded-lg object-cover grayscale opacity-60"
      />
      <div className="flex-1 min-w-0 text-gray-600 dark:text-gray-400">
        <Link
          href={`/product/${cart.productId}`}
          className="font-semibold break-words hover:underline underline-offset-4"
        >
          {cart.product?.name}
        </Link>
        {variantName && <p>{variantName}</p>}
        <p className="text-red-600 dark:text-red-400 font-medium">ของหมด</p>
      </div>
      <button
        type="button"
        aria-label={`ลบ ${cart.product?.name} ออก`}
        onClick={onDelete}
        className={`${OUTLINE_BUTTON} px-4 shrink-0`}
      >
        ลบออก
      </button>
    </li>
  );
}
