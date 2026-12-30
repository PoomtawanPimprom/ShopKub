"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ToastAction } from "@/app/components/ui/toast";
import { useCart } from "@/app/context/cartContext";
import { createCart } from "@/app/service/cart/service";
import { getErrorMessage } from "@/app/component/formErrors";
import { useToast } from "./use-toast";

/** How long the button shows a check mark after a product is added. */
const ADDED_MARK_MS = 1500;

interface CartSelection {
  productId: number;
  quantity: number;
  size?: string;
  color?: string;
}

/** Adds products to the buyer's cart and tells them how it went. */
export function useAddToCart() {
  const router = useRouter();
  const { data: session } = useSession();
  const { fetchCartAll } = useCart();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  // Counts up, so that adding again shows the check mark for the full time.
  const [addedCount, setAddedCount] = useState(0);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    if (addedCount === 0) return;
    setIsAdded(true);
    const timer = setTimeout(() => setIsAdded(false), ADDED_MARK_MS);
    return () => clearTimeout(timer);
  }, [addedCount]);

  /** Resolves to true when the product is in the cart. */
  const addToCart = async (selection: CartSelection): Promise<boolean> => {
    if (!session) {
      router.push("/login");
      return false;
    }
    setIsAdding(true);
    try {
      await createCart({ userId: Number(session.user.id), ...selection });
      await fetchCartAll();
      setAddedCount((count) => count + 1);
      toast({
        description: `ใส่ตะกร้าแล้ว ${selection.quantity} ชิ้น`,
        action: (
          <ToastAction
            altText="ดูตะกร้า"
            onClick={() => router.push("/cart")}
            className="h-11 text-base"
          >
            ดูตะกร้า
          </ToastAction>
        ),
      });
      return true;
    } catch (error) {
      console.error("Error adding product to cart:", error);
      toast({
        variant: "destructive",
        description: getErrorMessage(error) || "ใส่ตะกร้าไม่สำเร็จ ลองอีกครั้ง",
      });
      return false;
    } finally {
      setIsAdding(false);
    }
  };

  return { addToCart, isAdding, isAdded };
}
