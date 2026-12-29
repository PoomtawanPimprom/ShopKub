"use client";
import React, { useState } from "react";
import { ShoppingCart } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/app/components/ui/drawer";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useVariant } from "@/hooks/use-variant";
import { formatBaht } from "@/lib/format";
import { inventoryInterface } from "../interface/inventoryInterface";
import { productInterface } from "../interface/productInterface";
import { getInventoriesByProductId } from "../service/inventory/service";
import QuantityStepper from "./QuantityStepper";
import VariantPicker from "./VariantPicker";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "./styles";

interface AddToCartDrawerProps {
  product: productInterface;
}

/** True when there is nothing to choose: no sizes, no colors, and some stock. */
const hasSingleVariant = (inventories?: inventoryInterface[]) =>
  !!inventories?.length &&
  inventories.every((item) => !item.size && !item.color) &&
  inventories.some((item) => Number(item.quantity) > 0);

/**
 * Cart button. It adds a product without sizes or colors right away, and opens
 * a drawer to pick size, color and quantity for the others.
 */
export default function AddToCartDrawer({ product }: AddToCartDrawerProps) {
  const { addToCart, isAdding } = useAddToCart();
  const [isOpen, setIsOpen] = useState(false);
  const [inventory, setInventory] = useState<inventoryInterface[] | null>(null);
  const variant = useVariant(inventory ?? []);

  const handleOpen = async () => {
    if (hasSingleVariant(product.Inventory)) {
      await addToCart({ productId: product.id, quantity: 1 });
      return;
    }
    setIsOpen(true);
    setInventory(await getInventoriesByProductId(product.id, ""));
  };

  const handleAdd = async () => {
    if (!variant.isComplete) {
      variant.warn();
      return;
    }
    const isAdded = await addToCart({
      productId: product.id,
      color: variant.color,
      size: variant.size,
      quantity: variant.quantity,
    });
    if (isAdded) setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-label={`ใส่ตะกร้า ${product.name}`}
        disabled={isAdding}
        onClick={handleOpen}
        className="grid place-items-center w-11 h-11 shrink-0 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-60"
      >
        <ShoppingCart className="w-5 h-5" />
      </button>

      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerContent>
          <div className="mx-auto w-full max-w-md max-h-[80vh] overflow-y-auto">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-xl leading-snug">
                {product.name}
              </DrawerTitle>
              <DrawerDescription className="text-2xl font-bold text-brand">
                {formatBaht(product.price)}
              </DrawerDescription>
            </DrawerHeader>

            <div className="px-4">
              {inventory ? (
                <VariantPicker variant={variant} />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">กำลังโหลด</p>
              )}
              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="font-semibold">จำนวน</span>
                <QuantityStepper
                  quantity={variant.quantity}
                  max={variant.maxQuantity}
                  onChange={variant.setQuantity}
                />
              </div>
            </div>

            <DrawerFooter>
              <button
                type="button"
                disabled={!inventory || variant.isSoldOut || isAdding}
                onClick={handleAdd}
                className={`${PRIMARY_BUTTON} min-h-[48px] text-lg`}
              >
                เพิ่มลงตะกร้า
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className={OUTLINE_BUTTON}
              >
                ปิด
              </button>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
