"use client";
import { Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getErrorMessage } from "@/app/component/formErrors";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import { orderItemInterface } from "@/app/interface/orderItemInterface";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { UpdateOrderStatus } from "@/app/service/(payment)/service";
import { useToast } from "@/hooks/use-toast";
import { formatAddress, formatVariant } from "@/lib/format";

type prop = {
  products: orderItemInterface[];
  userAddress: userAddressInterface[];
};

/** Name, phone number and address of the buyer, to be copied onto the parcel. */
function Recipient({ address }: { address?: userAddressInterface }) {
  const { toast } = useToast();
  const [isCopied, setIsCopied] = useState(false);

  if (!address) {
    return <p className="text-gray-600 dark:text-gray-400">ผู้ซื้อไม่ได้ใส่ที่อยู่</p>;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${address.fullName} ${address.mobile}\n${formatAddress(address)}`
      );
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy address:", error);
      toast({
        variant: "destructive",
        description: "คัดลอกไม่สำเร็จ เลือกข้อความแล้วคัดลอกเอง",
      });
    }
  };

  return (
    <>
      <p className="font-semibold break-words">
        {address.fullName}{" "}
        <span className="font-normal">{address.mobile}</span>
      </p>
      <p className="break-words text-gray-700 dark:text-gray-300">
        {formatAddress(address)}
      </p>
      <button
        type="button"
        aria-label={`คัดลอกที่อยู่ของ ${address.fullName}`}
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 min-h-[44px] pr-2 text-brand font-medium hover:underline underline-offset-4"
      >
        <Copy aria-hidden="true" className="w-4 h-4" />
        <span aria-live="polite">
          {isCopied ? "คัดลอกแล้ว" : "คัดลอกที่อยู่"}
        </span>
      </button>
    </>
  );
}

export default function ShipList({ products, userAddress }: prop) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleOnShip = async (orderItemId: number) => {
    setIsSaving(true);
    try {
      await UpdateOrderStatus({ orderItemId });
      setConfirmingId(null);
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    } finally {
      setIsSaving(false);
    }
  };

  if (products.length === 0) {
    return (
      <p className="py-12 text-center text-lg text-gray-600 dark:text-gray-400">
        ไม่มีของที่ต้องส่ง
      </p>
    );
  }

  const recipientCount = new Set(products.map((item) => item.userAddressId))
    .size;

  return (
    <>
      <p aria-live="polite" className="mt-1 text-gray-600 dark:text-gray-400">
        เหลือ {products.length} รายการ ผู้รับ {recipientCount} คน
      </p>
      <ul className="mt-3 border-t divide-y dark:border-zinc-700 dark:divide-zinc-700">
        {products.map((item) => (
          <li
            key={item.id}
            className="py-4 grid grid-cols-[64px_minmax(0,1fr)] md:grid-cols-[72px_minmax(0,1fr)_minmax(0,1.2fr)_148px] gap-x-4 gap-y-3 items-center"
          >
            <img
              src={item.product?.image?.image1}
              alt=""
              className="w-16 h-16 md:w-[72px] md:h-[72px] rounded-lg object-cover bg-gray-200 dark:bg-zinc-700"
            />
            <div>
              <p className="font-semibold leading-snug break-words">
                {item.product?.name}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {formatVariant(item)} จำนวน {item.quantity}
              </p>
            </div>
            <div className="col-span-2 md:col-span-1">
              <Recipient
                address={userAddress.find(({ id }) => id === item.userAddressId)}
              />
            </div>
            <div className="col-span-2 md:col-span-1 grid gap-2">
              {confirmingId === item.id ? (
                <>
                  <button
                    type="button"
                    autoFocus
                    disabled={isSaving}
                    onClick={() => handleOnShip(item.id)}
                    className={PRIMARY_BUTTON}
                  >
                    ยืนยันว่าส่งแล้ว
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => setConfirmingId(null)}
                    className={OUTLINE_BUTTON}
                  >
                    ยังไม่ส่ง
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  aria-label={`ส่ง ${item.product?.name} แล้ว`}
                  onClick={() => setConfirmingId(item.id)}
                  className={PRIMARY_BUTTON}
                >
                  ส่งแล้ว
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
