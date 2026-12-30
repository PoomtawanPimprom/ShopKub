"use client";
import { useState } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import SearchInput from "./SearchInput";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import SwitchTheme, { useSwitchTheme } from "./SwitchTheme";
import { useCart } from "@/app/context/cartContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { formatBaht } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useUser } from "../context/userContext";
import Avatar from "./Avatar";
import Logo from "./Logo";
import { PAGE_WIDTH } from "./styles";

const MENU_ITEM = "min-h-[44px] text-base cursor-pointer";

/** Cart link; pointing at it with a mouse also shows what is in the cart. */
function CartLink() {
  const { item, itemCount, isLoaded } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const pieces = item.reduce((total, cart) => total + cart.quantity, 0);
  // The number moves when the cart changes, not when it is first loaded.
  const [shown, setShown] = useState({ pieces, isLoaded, hasChanged: false });
  if (shown.pieces !== pieces || shown.isLoaded !== isLoaded) {
    setShown({ pieces, isLoaded, hasChanged: shown.isLoaded });
  }

  return (
    <div
      onPointerEnter={(e) => e.pointerType === "mouse" && setIsOpen(true)}
      onPointerLeave={() => setIsOpen(false)}
    >
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen} modal={false}>
        <DropdownMenuTrigger asChild>
          <Link
            href="/cart"
            aria-label={`ตะกร้า ${itemCount} รายการ`}
            // The menu follows the mouse; a press only opens the cart page.
            onPointerDown={(e) => e.preventDefault()}
            onKeyDown={(e) => e.key === "Enter" && e.stopPropagation()}
            className="relative grid place-items-center w-11 h-11 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 press"
          >
            <ShoppingCart className="w-6 h-6" />
            {itemCount > 0 && (
              <span
                key={pieces}
                className={cn(
                  "absolute -top-0.5 right-0 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-xs font-semibold leading-5 text-center",
                  shown.hasChanged && "animate-pop"
                )}
              >
                {itemCount}
              </span>
            )}
          </Link>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={0}
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="w-72 max-h-[70vh] overflow-y-auto bg-white dark:bg-zinc-900 shadow-md"
        >
          {item.length === 0 ? (
            <p className="p-4 text-center text-gray-600 dark:text-gray-400">
              ไม่มีสินค้าในตะกร้า
            </p>
          ) : (
            <>
              <DropdownMenuLabel className="text-base font-semibold">
                สินค้าในตะกร้า {item.length} รายการ
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {item.map((cart) => (
                <DropdownMenuItem key={cart.id} asChild>
                  <Link
                    href={`/product/${cart.productId}`}
                    className="flex items-center gap-3 p-2 cursor-pointer"
                  >
                    <img
                      src={cart.product?.image?.image1}
                      alt=""
                      className="w-12 h-12 rounded-md object-cover"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {cart.product?.name}
                      </span>
                      <span className="block text-sm text-gray-600 dark:text-gray-400">
                        {formatBaht(cart.product?.price ?? 0)} x {cart.quantity}
                      </span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  href="/cart"
                  className="min-h-[44px] justify-center text-base font-semibold text-brand cursor-pointer"
                >
                  ไปที่ตะกร้าสินค้า
                </Link>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function AccountMenu() {
  const router = useRouter();
  const { data: session } = useSession();
  const { user } = useUser();
  const switchTheme = useSwitchTheme();
  const name = user?.name ?? session?.user?.name;
  const storeId = session?.user.storeId;

  const links: [href: string, label: string][] = session
    ? [
        ...(session.user.roleId !== "1"
          ? [["/admin", "แดชบอร์ดผู้ดูแลระบบ"] as [string, string]]
          : []),
        ...(storeId
          ? ([
              [`/store/${storeId}`, "ร้านค้าของฉัน"],
              [`/store/manage/${storeId}`, "จัดการร้านค้าของฉัน"],
            ] as [string, string][])
          : []),
        ["/profile", "โปรไฟล์"],
        ["/profile/purchase", "คำสั่งซื้อของฉัน"],
        ["/favorite", "สินค้าที่ชอบ"],
        ["/report/myreport", "การรายงานของฉัน"],
      ]
    : [["/login", "เข้าสู่ระบบ"]];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={name ? `บัญชีของ ${name}` : "บัญชี"}
          className="flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] md:pl-1.5 md:pr-4 rounded-full md:bg-zinc-100 hover:bg-zinc-200 dark:md:bg-zinc-800 dark:hover:bg-zinc-700 press"
        >
          <Avatar src={user?.profile} />
          <span className="hidden md:block max-w-[10rem] truncate font-semibold">
            {name ?? "บัญชี"}
          </span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60 dark:bg-zinc-900">
        {links.map(([href, label]) => (
          <DropdownMenuItem key={href} asChild className={MENU_ITEM}>
            <Link href={href}>{label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem
          onClick={switchTheme}
          className={cn(MENU_ITEM, "md:hidden")}
        >
          <span className="dark:hidden">ใช้ธีมมืด</span>
          <span className="hidden dark:inline">ใช้ธีมสว่าง</span>
        </DropdownMenuItem>
        {session && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className={MENU_ITEM}
              onClick={() => {
                signOut();
                router.push("/");
              }}
            >
              ออกจากระบบ
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Navbar() {
  const { status } = useSession();

  if (status === "loading") return null;

  return (
    <header className="relative z-30 bg-white shadow-md dark:bg-black dark:border-b dark:border-zinc-800">
      <div
        className={cn(
          PAGE_WIDTH,
          "flex items-center gap-x-2 sm:gap-x-4 lg:gap-x-10 h-16 md:h-20"
        )}
      >
        <Link
          href="/"
          aria-label="ShopKub หน้าแรก"
          className="flex items-center min-h-[44px] mr-auto lg:mr-0"
        >
          <Logo />
        </Link>
        <SearchInput className="hidden lg:flex flex-1 max-w-2xl mx-auto" />
        <SwitchTheme className="hidden md:grid" />
        <CartLink />
        <AccountMenu />
      </div>
      <div className="lg:hidden px-4 sm:px-6 pb-3">
        <SearchInput />
      </div>
    </header>
  );
}
