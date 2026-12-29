import { X } from "lucide-react";
import { cartItemInterface } from "@/app/interface/cartItemInterface";

interface CartItemRowProps {
  cart: cartItemInterface;
  selected: boolean;
  onToggleSelect: () => void;
  onQuantityChange: (delta: number) => void;
  onOpenProduct: () => void;
  onDelete: () => void;
}

interface QuantityButtonProps {
  label: "-" | "+";
  disabled: boolean;
  className: string;
  onClick: () => void;
}

const isOutOfStock = (cart: cartItemInterface): boolean => {
  const inventory = cart.product?.Inventory || [];
  const match = inventory.find(
    (inv) =>
      (inv.size || "") === (cart.size || "") &&
      (inv.color || "") === (cart.color || "")
  );
  return !match || Number(match.quantity) === 0;
};

function QuantityButton({
  label,
  disabled,
  className,
  onClick,
}: QuantityButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`dark:bg-zinc-700 flex items-center justify-center px-4 transition ${className} ${
        disabled
          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
          : "bg-gray-200 hover:bg-black hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

export default function CartItemRow({
  cart,
  selected,
  onToggleSelect,
  onQuantityChange,
  onOpenProduct,
  onDelete,
}: CartItemRowProps) {
  const outOfStock = isOutOfStock(cart);
  const quantity = cart.quantity || 1;

  return (
    <li
      className={`flex flex-col space-y-3 py-6 text-left sm:flex-row sm:space-x-5 sm:space-y-0 ${
        outOfStock ? "opacity-50" : ""
      }`}
    >
      <input
        type="checkbox"
        className="h-5 w-5 dark:bg-zinc-700 dark:border-zinc-600"
        checked={selected}
        onChange={onToggleSelect}
        disabled={outOfStock}
      />
      <div className="shrink-0">
        <img
          onClick={onOpenProduct}
          className="h-24 w-24 max-w-full rounded-lg object-cover hover:cursor-pointer"
          src={cart.product?.image!.image1}
          alt=""
        />
      </div>

      <div className="relative flex flex-1 flex-col justify-between">
        <div className="sm:col-gap-5 sm:grid sm:grid-cols-2">
          <div className="pr-8 sm:pr-5">
            <p
              onClick={onOpenProduct}
              className="text-base font-semibold text-gray-900 dark:text-white hover:cursor-pointer hover:text-gray-400"
            >
              {cart.product?.name}
            </p>
            {[cart.size, cart.color, cart.product?.store?.name].map(
              (detail, index) => (
                <p
                  key={index}
                  className="mx-0 mt-1 mb-0 text-sm text-gray-400 dark:text-gray-300"
                >
                  {detail}
                </p>
              )
            )}
          </div>

          <div className="mt-4 flex items-end justify-between sm:mt-0 sm:items-start sm:justify-end">
            <p className="dark:text-white shrink-0 w-20 text-base font-semibold text-gray-900 sm:order-2 sm:ml-8 sm:text-right">
              ราคารวม ฿ {(cart.product?.price || 0) * quantity}
            </p>

            <div className="sm:order-1">
              <div className="dark:text-gray-300 mx-auto flex h-8 items-stretch text-gray-600">
                <QuantityButton
                  label="-"
                  disabled={outOfStock}
                  className="rounded-l-md"
                  onClick={() => onQuantityChange(-1)}
                />
                <div
                  className={`flex w-full items-center justify-center px-4 text-xs uppercase transition ${
                    outOfStock
                      ? "bg-gray-300 text-gray-500"
                      : "bg-gray-100 dark:bg-zinc-600"
                  }`}
                >
                  {quantity}
                </div>
                <QuantityButton
                  label="+"
                  disabled={outOfStock}
                  className="rounded-r-md"
                  onClick={() => onQuantityChange(1)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-0 right-0 flex sm:bottom-0 sm:top-auto">
          <button
            onClick={onDelete}
            type="button"
            className="flex rounded p-2 text-center bg-red-600 hover:bg-red-500 text-white transition-all duration-200 ease-in-out  hover:text-gray-900"
          >
            <X />
          </button>
        </div>
      </div>
    </li>
  );
}
