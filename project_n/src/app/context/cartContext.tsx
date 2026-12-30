"use client";
import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { getCartById, getCountCartById } from "@/app/service/cart/service";
import { useSession } from "next-auth/react";
import { cartItemInterface } from "../interface/cartItemInterface";

// Context for cart interface
interface CartContextType {
  itemCount: number;
  item: cartItemInterface[];
  /** False until the cart has been fetched once; `item` is empty before that. */
  isLoaded: boolean;
  fetchCart: () => Promise<void>;
  fetchCartAll: () => Promise<void>;
}

// Default Context
const CartContext = createContext<CartContextType>({
  itemCount: 0,
  item: [],
  isLoaded: false,
  fetchCart: async () => { },
  fetchCartAll: async () => { },
});

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session } = useSession();
  const [, setAmountItem] = useState(0);
  const [item, setItem] = useState<cartItemInterface[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const itemCount = useMemo(() => item.length, [item]);

  const fetchCartAll = async () => {
    if(!session)  return
    const res = await getCartById(Number(session!.user.id));
    setItem(res);
    setIsLoaded(true);
  }
  // fetch amount cart items
  const fetchCart = async () => {
    if (!session?.user?.id) return;
    const res = await getCountCartById(Number(session!.user.id));
    setAmountItem(res);
  };

  useEffect(() => {
    fetchCart();
    fetchCartAll();
  }, [session]);

  return (
    <CartContext.Provider value={{ item, itemCount, isLoaded, fetchCart, fetchCartAll }}>
      {children}
    </CartContext.Provider>
  );
};

// Hook for use Context
export const useCart = () => useContext(CartContext);
