"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ToastAction } from "@/app/components/ui/toast";
import { useCart } from "@/app/context/cartContext";
import { createCart } from "@/app/service/cart/service";
import { getErrorMessage } from "@/app/component/formErrors";
import { useToast } from "./use-toast";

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

  return { addToCart, isAdding };
}
