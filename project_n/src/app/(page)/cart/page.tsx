"use client";
import React, { useEffect, useRef, useState } from "react";
import { Store } from "lucide-react";
import type { Session } from "next-auth";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createCart,
  deleteCartById,
  getCartById,
  updateCartById,
} from "@/app/service/cart/service";
import { CreateOrder } from "@/app/service/(payment)/service";
import { getErrorMessage } from "@/app/component/formErrors";
import { LogoMark } from "@/app/component/Logo";
import {
  CARD,
  PAGE_BACKGROUND,
  PAGE_WIDTH,
  PRIMARY_BUTTON,
} from "@/app/component/styles";
import { ToastAction } from "@/app/components/ui/toast";
import { useCart } from "@/app/context/cartContext";
import { cartItemInterface } from "@/app/interface/cartItemInterface";
import Loading from "@/app/loading";
import { useToast } from "@/hooks/use-toast";
import { formatBaht } from "@/lib/format";
import CartItemRow, { getStock, SoldOutItemRow } from "./CartItemRow";

const getTotalPrice = (carts: cartItemInterface[]) =>
  carts.reduce(
    (total, cart) => total + (cart.product?.price || 0) * cart.quantity,
    0
  );

const countPieces = (carts: cartItemInterface[]) =>
  carts.reduce((total, cart) => total + cart.quantity, 0);

/** The cart items of each store, in the order they are in the cart. */
function groupByStore(carts: cartItemInterface[]) {
  const groups = new Map<number, cartItemInterface[]>();
  carts.forEach((cart) => {
    const storeId = cart.product?.storeID ?? 0;
    groups.set(storeId, [...(groups.get(storeId) ?? []), cart]);
  });
  return Array.from(groups, ([storeId, items]) => ({
    storeId,
    storeName: items[0].product?.store?.name,
    items,
  }));
}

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
  const userId = Number(session.user.id);
  const [items, setItems] = useState<cartItemInterface[] | null>(null);
  // Everything that can be ordered is selected until the buyer unticks it.
  const [unselectedIds, setUnselectedIds] = useState<number[]>([]);
  const [isOrdering, setIsOrdering] = useState(false);
  // Quantity changes are sent one after the other, so the last one is kept.
  const pendingUpdate = useRef<Promise<unknown>>(Promise.resolve());

  const fetchCartDatas = async () => {
    setItems(await getCartById(userId));
  };

  useEffect(() => {
    fetchCartDatas();
  }, [userId]);

  if (!items) return <Loading />;

  const availableItems = items.filter((cart) => getStock(cart) > 0);
  const soldOutItems = items.filter((cart) => getStock(cart) <= 0);
  const selectedItems = availableItems.filter(
    (cart) => !unselectedIds.includes(cart.id)
  );
  const isAllSelected = selectedItems.length === availableItems.length;
  const isOverStock = selectedItems.some(
    (cart) => cart.quantity > getStock(cart)
  );

  const handleQuantityChange = (cart: cartItemInterface, quantity: number) => {
    setItems((current) =>
      current!.map((other) =>
        other.id === cart.id ? { ...other, quantity } : other
      )
    );
    pendingUpdate.current = pendingUpdate.current.then(async () => {
      try {
        await updateCartById(cart.id, { ...cart, quantity });
        fetchCartAll();
      } catch (error) {
        console.error("Failed to update cart:", error);
        toast({ variant: "destructive", description: getErrorMessage(error) });
        fetchCartDatas(); // back to the saved quantity
      }
    });
  };

  const toggleItem = (id: number) =>
    setUnselectedIds((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]
    );

  const toggleAll = () =>
    setUnselectedIds(isAllSelected ? availableItems.map(({ id }) => id) : []);

  const refreshCart = () => Promise.all([fetchCartDatas(), fetchCartAll()]);

  const restoreCartItem = async (cart: cartItemInterface) => {
    try {
      await createCart({
        userId,
        productId: cart.productId,
        color: cart.color,
        size: cart.size,
        quantity: cart.quantity,
      });
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    }
    await refreshCart();
  };

  const deleteCartItem = async (cart: cartItemInterface) => {
    await pendingUpdate.current;
    await deleteCartById(cart.id);
    await refreshCart();
    toast({
      description: `ลบ${cart.product?.name}แล้ว`,
      // A sold out product cannot be put back in the cart.
      action:
        getStock(cart) > 0 ? (
          <ToastAction
            altText="เอากลับ"
            onClick={() => restoreCartItem(cart)}
            className="h-11 text-base"
          >
            เอากลับ
          </ToastAction>
        ) : undefined,
    });
  };

  // Works when button is pressed
  const handleCheckout = async () => {
    if (selectedItems.length === 0) return;
    setIsOrdering(true);
    try {
      await pendingUpdate.current;
      const res = await CreateOrder({
        userId,
        items: selectedItems.map((cart) => ({
          productId: cart.productId,
          storeId: cart.product?.storeID,
          price: cart.product?.price,
          quantity: cart.quantity,
          color: cart.color,
          size: cart.size,
        })),
      });
      router.push(`/payment/${res.orderDetailId}`);
    } catch (error) {
      setIsOrdering(false);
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

  return (
    <div className={PAGE_BACKGROUND}>
      <div className={`${PAGE_WIDTH} animate-appear py-4 sm:py-8`}>
        <h1 className="text-2xl sm:text-3xl font-bold">ตะกร้าสินค้า</h1>

        {items.length === 0 ? (
          <div
            className={`${CARD} mt-4 py-14 px-4 grid justify-items-center text-center`}
          >
            <LogoMark />
            <p className="text-xl font-semibold mt-4">ยังไม่มีสินค้าในตะกร้า</p>
            <Link href="/" className={`${PRIMARY_BUTTON} px-6 mt-4`}>
              เลือกดูสินค้า
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 mt-4 items-start">
            <div className="lg:col-span-2 min-w-0 grid gap-4">
              {availableItems.length > 0 && (
                <div className={CARD}>
                  <label className="flex items-center gap-3 px-4 sm:px-6 min-h-[56px] border-b dark:border-zinc-700 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-5 h-5 accent-primary"
                      checked={isAllSelected}
                      onChange={toggleAll}
                    />
                    เลือกทั้งหมด {availableItems.length} รายการ
                  </label>
                  {groupByStore(availableItems).map((group) => (
                    <section
                      key={group.storeId}
                      className="px-4 sm:px-6 pt-4 pb-2 border-b last:border-b-0 dark:border-zinc-700"
                    >
                      <h2 className="font-semibold">
                        <Link
                          href={`/store/${group.storeId}`}
                          className="inline-flex items-center gap-2 hover:underline underline-offset-4"
                        >
                          <Store aria-hidden="true" className="w-5 h-5 shrink-0" />
                          {group.storeName}
                        </Link>
                      </h2>
                      <ul>
                        {group.items.map((cart) => (
                          <CartItemRow
                            key={cart.id}
                            cart={cart}
                            selected={!unselectedIds.includes(cart.id)}
                            onToggleSelect={() => toggleItem(cart.id)}
                            onQuantityChange={(quantity) =>
                              handleQuantityChange(cart, quantity)
                            }
                            onDelete={() => deleteCartItem(cart)}
                          />
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}

              {soldOutItems.length > 0 && (
                <section className={`${CARD} px-4 sm:px-6 pt-4 pb-2`}>
                  <h2 className="font-semibold">สั่งไม่ได้ตอนนี้</h2>
                  <ul>
                    {soldOutItems.map((cart) => (
                      <SoldOutItemRow
                        key={cart.id}
                        cart={cart}
                        onDelete={() => deleteCartItem(cart)}
                      />
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside
              className={`${CARD} p-4 sm:p-6 sticky bottom-0 lg:bottom-auto lg:top-6 -mx-4 sm:mx-0 rounded-none sm:rounded-xl shadow-[0_-4px_12px_rgba(0,0,0,.06)] lg:shadow-none`}
            >
              <h2 className="hidden sm:block text-xl font-bold mb-3">
                สรุปรายการ
              </h2>
              <div className="flex justify-between items-baseline gap-4">
                <span>สินค้า {countPieces(selectedItems)} ชิ้น</span>
                <span className="text-2xl font-bold tabular-nums">
                  {formatBaht(getTotalPrice(selectedItems))}
                </span>
              </div>
              <p className="text-sm mt-1 text-gray-600 dark:text-gray-400">
                ค่าส่งและส่วนลดคิดในหน้าถัดไป
              </p>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={
                  selectedItems.length === 0 || isOverStock || isOrdering
                }
                className={`${PRIMARY_BUTTON} w-full min-h-[52px] text-lg mt-3 sm:mt-4`}
              >
                {selectedItems.length === 0
                  ? "เลือกสินค้าก่อน"
                  : isOverStock
                  ? "ลดจำนวนสินค้าก่อน"
                  : "ชำระเงิน"}
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
