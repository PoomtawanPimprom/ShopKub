"use client";
import { Package, TicketPercent, Truck } from "lucide-react";
import React, { useState } from "react";
import {
  CARD,
  OUTLINE_BUTTON,
  SECTION_TITLE,
  TEXT_INPUT,
} from "@/app/component/styles";
import { discountInterface } from "@/app/interface/discountInterface";
import { orderDetailInterface } from "@/app/interface/orderDetailInterface";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { formatBaht, formatVariant } from "@/lib/format";
import { getUnitPrice } from "@/lib/orderPrice";
import { cancelDiscouteAction } from "./action-cancelPromotion";
import { AddDiscouteAction } from "./action-promotion";
import ChangeShipperModal from "./ChangeShipper-Modal";

type prop = {
  discount?: discountInterface | null;
  orderDetail: orderDetailInterface;
  orderItems: orderItemInterface[];
};

export default function ProductCart({
  discount,
  orderDetail,
  orderItems,
}: prop) {
  const [openModal, setOpenModal] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const AddDiscouteActionBindOrderDetail = AddDiscouteAction.bind(null, {
    orderDetailId: orderDetail.id,
  });

  const handleCancel = async () => {
    setMessage(null);
    await cancelDiscouteAction({
      orderDetailId: orderDetail.id,
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formdata = new FormData(event.currentTarget);
    const result = await AddDiscouteActionBindOrderDetail(formdata);
    setMessage(result?.message || "เกิดข้อผิดพลาด");
  };

  return (
    <>
      <section className={`${CARD} p-4 sm:p-6 pb-2 sm:pb-3`}>
        <h2 className={SECTION_TITLE}>
          <Package aria-hidden="true" className="w-5 h-5 shrink-0" />
          รายการสั่งซื้อ
        </h2>
        <ul className="mt-1 divide-y dark:divide-zinc-700">
          {orderItems.map((item) => (
            <li key={item.id} className="flex items-center gap-3 sm:gap-4 py-3">
              <img
                src={item.product?.image?.image1}
                alt=""
                className="w-16 h-16 shrink-0 rounded-lg object-cover bg-gray-200 dark:bg-zinc-700"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold leading-snug break-words">
                  {item.product?.name}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                  {formatVariant(item)} จำนวน {item.quantity}
                </p>
              </div>
              <p className="font-semibold tabular-nums">
                {formatBaht(item.quantity * getUnitPrice(item))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section
        className={`${CARD} p-4 sm:p-6 flex items-center justify-between gap-3`}
      >
        <div>
          <h2 className={SECTION_TITLE}>
            <Truck aria-hidden="true" className="w-5 h-5 shrink-0" />
            รูปแบบการส่ง
          </h2>
          <p className="mt-1">
            {orderDetail.transport?.providerName}{" "}
            <span className="font-semibold">
              {formatBaht(orderDetail.transport?.transportPrice ?? 0)}
            </span>
          </p>
        </div>
        <button
          type="button"
          aria-label="เปลี่ยนรูปแบบการส่ง"
          onClick={() => setOpenModal(true)}
          className={`${OUTLINE_BUTTON} px-4`}
        >
          เปลี่ยน
        </button>
        <ChangeShipperModal
          orderDetailId={orderDetail.id}
          currentTransportId={orderDetail.transportId}
          open={openModal}
          onClose={() => setOpenModal(false)}
        />
      </section>

      <section className={`${CARD} p-4 sm:p-6`}>
        <h2 className={SECTION_TITLE}>
          <TicketPercent aria-hidden="true" className="w-5 h-5 shrink-0" />
          ส่วนลด
        </h2>
        {discount ? (
          <div className="flex items-center justify-between gap-3 mt-1">
            <p className="min-w-0 break-words">
              โค้ด {discount.code}{" "}
              <span className="font-semibold text-brand">
                ลด {formatBaht(discount.discountAmount)}
              </span>
            </p>
            <button
              type="button"
              onClick={handleCancel}
              className={`${OUTLINE_BUTTON} px-4 shrink-0`}
            >
              เอาโค้ดออก
            </button>
          </div>
        ) : (
          <form className="mt-2" onSubmit={handleSubmit}>
            <label htmlFor="discountCode">โค้ดส่วนลด</label>
            <div className="flex gap-2 mt-1">
              <input
                id="discountCode"
                name="discountCode"
                type="text"
                autoComplete="off"
                onChange={() => setMessage(null)}
                className={`${TEXT_INPUT} flex-1 min-w-0`}
              />
              <button className={`${OUTLINE_BUTTON} px-4`}>ใช้โค้ด</button>
            </div>
            <p
              role="alert"
              className="mt-1 text-red-600 dark:text-red-400 empty:hidden"
            >
              {message}
            </p>
          </form>
        )}
      </section>
    </>
  );
}
