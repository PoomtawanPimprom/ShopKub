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
import { Separator } from "@/app/components/ui/separator";

export default function Voucher() {
  const { data: session } = useSession();
  const [ coupon , setCoupon ] = useState<discountInterface[]>([]);
  const [userData, setUserData] = useState<userInterface>(createEmptyUser);

  const fetchUsedCoupon = async () => {
    const res = await getUsedDiscount();
    setCoupon(res);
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
        <div className={`${CARD} w-full flex-1 min-w-0 flex flex-col gap-4 p-4 sm:p-6`}>
 
          {/* ส่วนของคูปอง */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-4">คูปองของคุณ</h2>
            <Separator className='dark:bg-white mb-6' />
            {/* Grid คูปอง */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {coupon.map((item) => (
                <CouponCard key={item.id} title={item.name} code={item.code} discount={item.discountAmount}  />
              ))}

          
            </div>
          </div>
        </div>
      </div>
    </section>

  );
}
