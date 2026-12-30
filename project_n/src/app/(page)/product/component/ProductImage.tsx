"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { productInterface } from "@/app/interface/productInterface";
import { cn } from "@/lib/utils";

interface prop {
  product: productInterface;
}

const ARROW_BUTTON =
  "absolute top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 rounded-full bg-white/90 text-gray-900 shadow hover:bg-white press";

export default function ProductImage({ product }: prop) {
  const [currentImage, setCurrentImage] = useState(0);
  // Stays underneath while the next image fades in.
  const [previousImage, setPreviousImage] = useState<number | null>(null);

  const images = Object.values(product.image ?? {}).filter(
    (img): img is string => typeof img === "string" && img.length > 0
  );

  if (images.length === 0) {
    return (
      <div className="grid place-items-center aspect-[4/3] lg:aspect-[1.08] rounded-xl bg-gray-200 text-gray-600 dark:bg-zinc-800 dark:text-gray-400">
        ยังไม่มีรูปสินค้า
      </div>
    );
  }

  const show = (index: number) => {
    if (index === currentImage) return;
    setPreviousImage(currentImage);
    setCurrentImage(index);
  };

  const move = (step: number) =>
    show((currentImage + step + images.length) % images.length);

  return (
    <div className="min-w-0">
      <div className="relative w-full aspect-[4/3] lg:aspect-[1.08] overflow-hidden rounded-xl bg-gray-200 dark:bg-zinc-800">
        {previousImage !== null && (
          <Image
            key={previousImage}
            src={images[previousImage]}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 600px"
          />
        )}
        <Image
          key={currentImage}
          src={images[currentImage]}
          alt={`${product.name} รูปที่ ${currentImage + 1}`}
          fill
          className={cn(
            "object-cover",
            previousImage !== null && "animate-fade"
          )}
          sizes="(max-width: 1024px) 100vw, 600px"
          priority
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              className={cn(ARROW_BUTTON, "left-3")}
              aria-label="รูปก่อนหน้า"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              className={cn(ARROW_BUTTON, "right-3")}
              aria-label="รูปถัดไป"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 mt-3">
          {images.map((img, index) => (
            <button
              key={img}
              type="button"
              onClick={() => show(index)}
              aria-label={`ดูรูปที่ ${index + 1}`}
              aria-pressed={index === currentImage}
              className={cn(
                "relative w-14 h-14 sm:w-20 sm:h-20 rounded-lg overflow-hidden ring-1 ring-gray-300 hover:ring-primary dark:ring-zinc-600 transition-shadow",
                index === currentImage &&
                  "ring-2 ring-primary dark:ring-brand"
              )}
            >
              <Image src={img} alt="" fill className="object-cover" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
