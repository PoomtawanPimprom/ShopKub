"use client";

import { MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CARD, OUTLINE_BUTTON, SECTION_TITLE } from "@/app/component/styles";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { formatAddress } from "@/lib/format";
import { CreateAddressDialog } from "../../profile/address/CreateAddressDialog";
import SelectAddressModal from "./SelectAddress-Modal";

type SelectAddressProps = {
  userId: number;
  addresses: userAddressInterface[];
  defaultAddress?: userAddressInterface;
};

export default function SelectAddress({
  userId,
  addresses,
  defaultAddress,
}: SelectAddressProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={SECTION_TITLE}>
          <MapPin aria-hidden="true" className="w-5 h-5 shrink-0" />
          ที่อยู่ในการจัดส่ง
        </h2>
        {addresses.length > 0 && (
          <button
            type="button"
            aria-label={defaultAddress ? "เปลี่ยนที่อยู่" : "เลือกที่อยู่"}
            onClick={() => setIsModalOpen(true)}
            className={`${OUTLINE_BUTTON} px-4 shrink-0`}
          >
            {defaultAddress ? "เปลี่ยน" : "เลือก"}
          </button>
        )}
      </div>

      {defaultAddress ? (
        <>
          <p className="mt-1 font-semibold">
            {defaultAddress.fullName}{" "}
            <span className="font-normal">{defaultAddress.mobile}</span>
          </p>
          <p className="break-words text-gray-700 dark:text-gray-300">
            {formatAddress(defaultAddress)}
          </p>
        </>
      ) : addresses.length > 0 ? (
        <p className="mt-1">ยังไม่ได้เลือกที่อยู่สำหรับคำสั่งซื้อนี้</p>
      ) : (
        <div className="mt-1">
          <p className="mb-3">ยังไม่มีที่อยู่ เพิ่มที่อยู่ก่อนชำระเงิน</p>
          <CreateAddressDialog
            onAddressCreated={() => router.refresh()}
            userId={userId}
            isDefault
          />
        </div>
      )}

      <SelectAddressModal
        // Starts again from the saved address each time it is opened.
        key={String(isModalOpen)}
        userId={userId}
        addresses={addresses}
        defaultAddress={defaultAddress}
        onAddressesChanged={() => router.refresh()}
        onClose={() => setIsModalOpen(false)}
        open={isModalOpen}
      />
    </section>
  );
}
