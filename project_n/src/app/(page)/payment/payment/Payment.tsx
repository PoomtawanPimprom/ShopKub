"use client";

import { CreditCard, Download, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { getErrorMessage } from "@/app/component/formErrors";
import {
  CARD,
  OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  SECTION_TITLE,
} from "@/app/component/styles";
import { useCart } from "@/app/context/cartContext";
import {
  CancelOrder,
  CreatePayment,
  UpdatePaymentStatusWhenChecked,
} from "@/app/service/(payment)/service";
import { useToast } from "@/hooks/use-toast";
import {
  deleteUploadedImage,
  genarateImageName,
  uploadImageToFirebase,
} from "@/lib/firebase/firebase";
import { formatBaht } from "@/lib/format";

type prop = {
  orderDetailId: number;
  hasAddress: boolean;
  itemsPrice: number;
  shippingPrice: number;
  discountAmount: number;
};

function PriceLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden="true"
        className="grid place-items-center w-7 h-7 shrink-0 rounded-full bg-primary text-white text-sm font-semibold"
      >
        {number}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold leading-7">{title}</p>
        {children}
      </div>
    </li>
  );
}

/** Saves the QR code as a picture, to be opened in a bank app on the same phone. */
async function saveQrCode(url: string) {
  // The image optimizer serves it from this site; browsers refuse to save a
  // picture straight from another one.
  const params = new URLSearchParams({ url, w: "640", q: "75" });
  const response = await fetch(`/_next/image?${params}`, {
    headers: { Accept: "image/png" },
  });
  if (!response.ok) throw new Error(`Failed to load QR code: ${response.status}`);
  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "shopkub-promptpay.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export default function Payment({
  orderDetailId,
  hasAddress,
  itemsPrice,
  shippingPrice,
  discountAmount,
}: prop) {
  const { toast } = useToast();
  const router = useRouter();
  const { fetchCartAll } = useCart();
  const [image, setImage] = useState<File | null>(null);
  const [status, setStatus] = useState<"ready" | "paying" | "paid">("ready");
  const [error, setError] = useState<string | null>(null);
  const [isAskingToCancel, setIsAskingToCancel] = useState(false);

  const amount = itemsPrice + shippingPrice - discountAmount;
  const qrCodeUrl = `https://promptpay.io/0991523224/${amount}.png`;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAddress) {
      setError("เลือกที่อยู่จัดส่งก่อน แล้วค่อยยืนยัน");
      return;
    }
    if (image === null) {
      setError("แนบสลิปก่อน แล้วค่อยยืนยัน");
      return;
    }

    let url = "";
    try {
      setStatus("paying");
      setError(null);

      //upload image to firebase
      const imagename = genarateImageName();
      const upload = await uploadImageToFirebase(image, imagename, "slip");
      url = upload.downloadURL;

      //create payment
      const createPayment = await CreatePayment({
        orderId: orderDetailId,
        moneySlip: url,
      });

      //verify slip and mark the order as paid (checked on the server)
      const formData = new FormData();
      formData.append("orderDetailId", String(orderDetailId));
      formData.append("paymentId", String(createPayment.payment.id));
      formData.append("file", image);
      await UpdatePaymentStatusWhenChecked(formData);

      setStatus("paid");
      toast({ variant: "success", description: "ชำระเงินเรียบร้อยแล้ว" });
      fetchCartAll();
      router.push(`/profile/purchase`);
    } catch (error) {
      console.error("Error submitting payment:", error);
      setStatus("ready");
      setError(getErrorMessage(error) || "ชำระเงินไม่สำเร็จ ลองอีกครั้ง");
      if (url) await deleteUploadedImage("slip", url);
    }
  };

  const handleCancelOrder = async () => {
    try {
      await CancelOrder(orderDetailId);
      router.push(`/cart`);
    } catch (error) {
      setIsAskingToCancel(false);
      setError(getErrorMessage(error) || "ยกเลิกไม่สำเร็จ ลองอีกครั้ง");
    }
  };

  const handleSaveQrCode = async () => {
    try {
      await saveQrCode(qrCodeUrl);
    } catch (error) {
      console.error(error);
      window.open(qrCodeUrl, "_blank", "noopener");
    }
  };

  const handleFileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setError(null);
    }
  };

  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h2 className={SECTION_TITLE}>
        <CreditCard aria-hidden="true" className="w-5 h-5 shrink-0" />
        ยอดที่ต้องจ่าย
      </h2>
      <dl className="grid gap-1 mt-3">
        <PriceLine label="ราคาสินค้า" value={formatBaht(itemsPrice)} />
        <PriceLine label="ค่าส่ง" value={formatBaht(shippingPrice)} />
        {discountAmount > 0 && (
          <PriceLine label="ส่วนลด" value={`-${formatBaht(discountAmount)}`} />
        )}
        <div className="flex justify-between items-baseline gap-4 border-t dark:border-zinc-700 mt-2 pt-3">
          <dt className="font-semibold text-lg">รวมทั้งหมด</dt>
          <dd className="text-3xl font-bold tabular-nums">
            {formatBaht(amount)}
          </dd>
        </div>
      </dl>

      <form onSubmit={onSubmit}>
        <ol className="grid gap-5 mt-5 pt-5 border-t dark:border-zinc-700">
          <Step number={1} title="สแกนจ่ายด้วยพร้อมเพย์">
            <img
              src={qrCodeUrl}
              alt={`คิวอาร์พร้อมเพย์ ยอด ${formatBaht(amount)}`}
              className="w-52 min-h-[208px] mt-2 rounded-lg bg-white"
            />
            <button
              type="button"
              onClick={handleSaveQrCode}
              className={`${OUTLINE_BUTTON} px-4 mt-2`}
            >
              <Download aria-hidden="true" className="w-5 h-5" />
              บันทึกรูปคิวอาร์
            </button>
          </Step>
          <Step number={2} title="แนบสลิป">
            <label
              className={`mt-2 cursor-pointer rounded-lg focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-brand ${
                image
                  ? "flex items-center gap-3 pl-3 pr-1 min-h-[52px] border border-primary dark:border-brand"
                  : "grid justify-items-center gap-1 px-3 py-4 text-center border-2 border-dashed border-gray-300 bg-gray-50 hover:border-primary dark:border-zinc-600 dark:bg-zinc-900 dark:hover:border-brand"
              }`}
            >
              {image ? (
                <>
                  <span className="flex-1 min-w-0 truncate">{image.name}</span>
                  <span className="grid place-items-center min-h-[44px] px-3 font-semibold text-brand">
                    เปลี่ยนรูป
                  </span>
                </>
              ) : (
                <>
                  <Upload aria-hidden="true" className="w-6 h-6" />
                  <span className="font-semibold">เลือกรูปสลิป</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    รูปจากแอปธนาคาร ให้เห็นยอดและเวลา
                  </span>
                </>
              )}
              <input
                accept="image/*"
                name="slip"
                type="file"
                className="sr-only"
                onChange={handleFileImageChange}
              />
            </label>
          </Step>
        </ol>

        <button
          disabled={status !== "ready"}
          className={`${PRIMARY_BUTTON} w-full min-h-[52px] text-lg mt-5`}
        >
          {status === "ready"
            ? "ยืนยันการชำระเงิน"
            : status === "paying"
            ? "กำลังตรวจสลิป"
            : "ชำระเงินแล้ว"}
        </button>
        <p
          role="alert"
          className="mt-2 text-center text-red-600 dark:text-red-400 empty:hidden"
        >
          {error}
        </p>
      </form>

      {isAskingToCancel ? (
        <div className="mt-4 pt-4 border-t dark:border-zinc-700">
          <p className="text-center font-semibold">ยกเลิกคำสั่งซื้อนี้ใช่ไหม</p>
          <p className="text-center text-gray-600 dark:text-gray-400">
            ถ้าโอนเงินแล้ว อย่าเพิ่งยกเลิก ให้แนบสลิปแทน
          </p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => setIsAskingToCancel(false)}
              className={OUTLINE_BUTTON}
            >
              ไม่ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleCancelOrder}
              className="min-h-[44px] rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700"
            >
              ยกเลิกคำสั่งซื้อ
            </button>
          </div>
        </div>
      ) : (
        status === "ready" && (
          <button
            type="button"
            onClick={() => setIsAskingToCancel(true)}
            className="block mx-auto mt-1 min-h-[44px] px-3 text-gray-600 hover:text-red-600 hover:underline underline-offset-4 dark:text-gray-400 dark:hover:text-red-400"
          >
            ยกเลิกคำสั่งซื้อ
          </button>
        )
      )}
    </section>
  );
}
