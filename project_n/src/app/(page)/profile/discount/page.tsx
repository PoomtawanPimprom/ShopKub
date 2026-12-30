"use client";
import { CARD, PAGE_BACKGROUND, SIDE_MENU_PAGE } from "@/app/component/styles";
import { useEffect, useState } from "react";
import MenuLeft from "../menuleft";
import { createEmptyUser } from "../emptyUser";
import { userInterface } from "@/app/interface/userInterface";
import { useSession } from "next-auth/react";
import { getUserById } from "@/app/service/profile/service";
import CouponCard from "./components/CouponCard";
import { discountInterface } from "@/app/interface/discountInterface";
import { getUsedDiscount } from "@/app/service/usedDiscount/service";

export default function Voucher() {
  const { data: session } = useSession();
  const [ coupon , setCoupon ] = useState<discountInterface[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<userInterface>(createEmptyUser);

  const fetchUsedCoupon = async () => {
    const res = await getUsedDiscount();
    setCoupon(res);
    setIsLoading(false);
  }

  const fetchUserData = async () => {
    const res = await getUserById(Number(session?.user.id));
    setUserData(res);
  };

  useEffect(() => {
    fetchUsedCoupon();
    fetchUserData();
  }, [session]);

  return (

    <section id="profile" className={PAGE_BACKGROUND}>
      <div className={SIDE_MENU_PAGE}>
        {/* เมนูซ้าย */}
        <MenuLeft checkCreatedStore={session?.user.storeId} profile={userData} />
        <div className={`${CARD} animate-appear w-full flex-1 min-w-0 flex flex-col gap-4 p-4 sm:p-6`}>
 
          <h1 className="text-2xl font-bold">คูปองของคุณ</h1>
          {coupon.length === 0 ? (
            <p className="py-8 text-center text-lg text-gray-600 dark:text-gray-400">
              {isLoading ? "กำลังโหลด..." : "ตอนนี้ไม่มีคูปองที่ใช้ได้"}
            </p>
          ) : (
            <>
              <p className="-mt-3 text-gray-600 dark:text-gray-400">
                คัดลอกโค้ดไปใส่ในหน้าชำระเงิน
              </p>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {coupon.map((item) => (
                  <li key={item.id}>
                    <CouponCard title={item.name} code={item.code} discount={item.discountAmount} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>

  );
}
