"use client";
import { getErrorMessage } from "@/app/component/formErrors";
import { OUTLINE_BUTTON } from "@/app/component/styles";
import { favoriteInterface } from "@/app/interface/favoriteInterface";
import { deleteFavoriteByid } from "@/app/service/favorite/service";
import { useToast } from "@/hooks/use-toast";
import { formatBaht, formatThaiDate } from "@/lib/format";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProductInfoCard({ data }: { data: favoriteInterface }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isRemoving, setIsRemoving] = useState(false);

  const handleRemove = async () => {
    setIsRemoving(true);
    try {
      await deleteFavoriteByid(data.id);
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
      setIsRemoving(false);
    }
  };

  return (
    <li className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[112px_minmax(0,1fr)_auto]">
      <img
        src={data.product?.image?.image1}
        alt=""
        className="h-[88px] w-[88px] rounded-lg bg-gray-200 object-cover dark:bg-zinc-700 sm:h-28 sm:w-28"
      />
      <div>
        <Link
          href={`/product/${data.productId}`}
          className="-my-2.5 inline-block break-words py-2.5 text-lg font-semibold leading-snug underline-offset-4 hover:underline"
        >
          {data.product?.name}
        </Link>
        <p className="break-words text-gray-600 dark:text-gray-400">
          {data.product?.store?.name}
        </p>
        <p className="text-xl font-bold tabular-nums">
          {formatBaht(data.product?.price ?? 0)}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          เก็บไว้เมื่อ {formatThaiDate(data.createdAt)}
        </p>
      </div>
      <button
        type="button"
        aria-label={`เอา ${data.product?.name} ออกจากสินค้าที่ชอบ`}
        disabled={isRemoving}
        onClick={handleRemove}
        className={`${OUTLINE_BUTTON} col-span-2 px-5 sm:col-span-1`}
      >
        เอาออก
      </button>
    </li>
  );
}
