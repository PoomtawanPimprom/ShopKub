"use client";
import React, { useState } from "react";
import { Copy } from "lucide-react";
import { OUTLINE_BUTTON } from "@/app/component/styles";
import { useToast } from "@/hooks/use-toast";
import { formatBaht } from "@/lib/format";

interface CouponProps {
  title: string;
  code: string;
  discount: number;
}

const CouponCard: React.FC<CouponProps> = ({ title, code, discount }) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      console.error("Failed to copy coupon:", error);
      toast({
        variant: "destructive",
        description: "คัดลอกไม่สำเร็จ เลือกข้อความแล้วคัดลอกเอง",
      });
    }
  };

  return (
    <div className="flex h-full flex-col rounded-lg border p-4 dark:border-zinc-700">
      <p className="text-2xl font-bold text-brand">
        ลด {formatBaht(discount)}
      </p>
      <p className="mb-3 break-words">{title}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="break-all text-lg font-semibold">{code}</span>
        <button
          type="button"
          aria-label={`คัดลอกโค้ด ${code}`}
          onClick={handleCopy}
          className={`${OUTLINE_BUTTON} px-4`}
        >
          <Copy aria-hidden="true" className="h-4 w-4" />
          <span aria-live="polite">{copied ? "คัดลอกแล้ว" : "คัดลอก"}</span>
        </button>
      </div>
    </div>
  );
};

export default CouponCard;
