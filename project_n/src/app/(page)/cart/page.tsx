"use client";
import React, { useEffect, useState } from "react";
import { FaLongArrowAltRight } from "react-icons/fa";
import {
  deleteCartById,
  getCartById,
  updateCartById,
} from "@/app/service/cart/service";
import { useToast } from "@/hooks/use-toast";
import { cartItemInterface } from "@/app/interface/cartItemInterface";
import { CreateOrder } from "@/app/service/(payment)/service";
import type { Session } from "next-auth";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Loading from "@/app/loading";
import { useCart } from "@/app/context/cartContext";
import { getErrorMessage } from "@/app/component/formErrors";
import CartItemRow from "./CartItemRow";

const MAX_QUANTITY = 100;

/** Quantity of a cart item after adding `delta`, kept between 0 and 100. */
const getAdjustedQuantity = (cart: cartItemInterface, delta: number) =>
  Math.max(0, Math.min((cart.quantity || 1) + delta, MAX_QUANTITY));

const getTotalPrice = (carts: cartItemInterface[]) =>
  carts.reduce(
    (total, cart) =>
      total + (cart.product?.price || 0) * (cart.quantity || 1),
    0
  );

function Cart() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status !== "loading" && !session) {
      router.push("/login");
    }
  }, [status, session, router]);

  if (status === "loading" || !session) {
    return <Loading />;
  }

  return <CartContent session={session} />;
}

function CartContent({ session }: { session: Session }) {
  const router = useRouter();
  const { fetchCartAll } = useCart();
  const { toast } = useToast();
  const [item, setItem] = useState<cartItemInterface[]>([]);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  const handleQuantityChange = async (index: number, delta: number) => {
    setItem((prevItems) =>
      prevItems.map((cart, i) =>
        i === index
          ? { ...cart, quantity: getAdjustedQuantity(cart, delta) }
          : cart
      )
    );
    const updatedCart = item[index];
    try {
      await updateCartById(updatedCart.id, {
        ...updatedCart,
        quantity: getAdjustedQuantity(updatedCart, delta),
      });
    } catch (error) {
      console.error("Failed to update cart:", error);
      toast({ variant: "destructive", description: getErrorMessage(error) });
      fetchCartDatas(); // back to the saved quantity
    }
  };

  const handleCheckboxChange = (id: number) => {
    setSelectedItems(
      (prevSelected) =>
        prevSelected.includes(id)
          ? prevSelected.filter((itemId) => itemId !== id) // เอา id ออกถ้าอยู่ใน selected
          : [...prevSelected, id] // add id เข้าไปถ้ายังไม่มี
    );
  };

  const selectedCartItems = item.filter((cart) =>
    selectedItems.includes(cart.id)
  );

  // Works when button is pressed
  const handleCheckout = async () => {
    try {
      if (selectedCartItems.length === 0) return;

      // Payload for OrderItem
      const orderItems = selectedCartItems.map((cart) => ({
        productId: cart.productId,
        storeId: cart.product?.storeID,
        price: cart.product?.price,
        quantity: cart.quantity || 1,
        color: cart.color,
        size: cart.size,
      }));
      const data = {
        userId: Number(session?.user.id),
        items: orderItems,
      };

      //create order
      const res = await CreateOrder(data);

      router.push(`/payment/${res.orderDetailId}`);
    } catch (error) {
      const message = getErrorMessage(error);
      if (message) {
        toast({
          variant: "destructive",
          description: message,
        });
        router.push(`/profile/purchase`);
      }
    }
  };

  const goToProduct = (id: string | number) => {
    router.push(`/product/${id}`);
  };

  const deleteCartItem = async (id: number) => {
    await deleteCartById(id);
    fetchCartDatas();
    fetchCartAll();
  };

  const fetchCartDatas = async () => {
    if (!session?.user?.id) return; // ป้องกัน error
    const res = await getCartById(Number(session.user.id));
    setItem(res);
  };

  useEffect(() => {
    if (session.user?.id) {
      fetchCartDatas(); // เรียกใช้เมื่อ session พร้อมใช้งาน
    }
  }, [session]);

  return (
    <section className="h-screen sm:py-16 lg:py-20">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center">
          <h1 className="dark:text-white text-2xl font-semibold text-gray-900">
            รถเข็น
          </h1>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-2xl md:mt-12">
        <div className="dark:bg-zinc-800 dark:border-zinc-600 bg-white border-4 border-black">
          <div className="px-4 py-6 sm:px-8 sm:py-10">
            <div className="flow-root">
              <ul className="-my-8 ">
                {item.map((cart, index) => (
                  <CartItemRow
                    key={cart.id}
                    cart={cart}
                    selected={selectedItems.includes(cart.id)}
                    onToggleSelect={() => handleCheckboxChange(cart.id)}
                    onQuantityChange={(delta) =>
                      handleQuantityChange(index, delta)
                    }
                    onOpenProduct={() => goToProduct(cart.product?.id!)}
                    onDelete={() => deleteCartItem(cart.id)}
                  />
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="dark:text-white text-sm font-medium text-gray-900">
                รวม
              </p>
              <p className="dark:text-white text-2xl font-semibold text-gray-900">
                <span className="dark:text-gray-300 text-xs font-normal text-gray-400">
                  ฿
                </span>
                {getTotalPrice(selectedCartItems).toFixed(2)}
              </p>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={handleCheckout}
                type="button"
                className="group inline-flex w-full items-center justify-center rounded-md bg-gray-900 dark:bg-zinc-700 px-6 py-4 text-lg font-semibold text-white transition-all duration-200 ease-in-out focus:shadow hover:bg-gray-800 dark:hover:bg-zinc-600"
              >
                ชำระเงิน
                <FaLongArrowAltRight className="group-hover:ml-8 ml-4 h-6 w-6 transition-all" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Cart;
