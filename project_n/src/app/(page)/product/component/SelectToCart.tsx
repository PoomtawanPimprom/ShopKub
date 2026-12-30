"use client";

import { Flag } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import CartIcon from "@/app/component/CartIcon";
import QuantityStepper from "@/app/component/QuantityStepper";
import VariantPicker from "@/app/component/VariantPicker";
import { CARD, PRIMARY_BUTTON } from "@/app/component/styles";
import { inventoryInterface } from "@/app/interface/inventoryInterface";
import { productInterface } from "@/app/interface/productInterface";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useVariant } from "@/hooks/use-variant";
import { formatBaht } from "@/lib/format";
import ModalReportForm from "../../report/component/modalReportForm";
import LikeButtonProductPage from "./LikeButton";

type SelectProp = {
  productId: number;
  product: productInterface;
  inventory: inventoryInterface[];
};

export default function SelectToCart({
  product,
  inventory,
  productId,
}: SelectProp) {
  const { data: session } = useSession();
  const { addToCart, isAdding, isAdded } = useAddToCart();
  const variant = useVariant(inventory);
  const [openReportModal, setOpenReportModal] = useState(false);

  const handleAdd = () => {
    if (!variant.isComplete) {
      variant.warn();
      return;
    }
    addToCart({
      productId,
      color: variant.color,
      size: variant.size,
      quantity: variant.quantity,
    });
  };

  return (
    <div className={`${CARD} p-4 sm:p-6`}>
      <h1 className="text-2xl sm:text-4xl font-bold leading-snug break-words">
        {product.name}
      </h1>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-4">
        <p className="text-3xl font-bold text-brand">
          {formatBaht(product.price)}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          ขายแล้ว {product.sales} ชิ้น
        </p>
      </div>

      <VariantPicker variant={variant} />

      <div className="flex flex-wrap items-center sm:flex-nowrap gap-2 mt-4">
        <QuantityStepper
          quantity={variant.quantity}
          max={variant.maxQuantity}
          onChange={variant.setQuantity}
        />
        <div className="ml-auto sm:order-3">
          <LikeButtonProductPage
            userId={Number(session?.user.id)}
            productId={productId}
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={variant.isSoldOut || isAdding}
          className={`${PRIMARY_BUTTON} min-h-[48px] w-full sm:w-auto sm:flex-1 text-lg`}
        >
          <CartIcon isAdded={isAdded} />
          {variant.isSoldOut ? "ของหมด" : "เพิ่มลงตะกร้า"}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setOpenReportModal(true)}
        className="mt-3 -mb-2 inline-flex items-center gap-2 min-h-[44px] text-sm text-gray-600 hover:text-red-600 hover:underline underline-offset-4 dark:text-gray-400 dark:hover:text-red-400"
      >
        <Flag aria-hidden="true" className="w-4 h-4" />
        รายงานสินค้านี้
      </button>
      <ModalReportForm
        productId={productId}
        open={openReportModal}
        onClose={() => setOpenReportModal(false)}
      />
    </div>
  );
}
