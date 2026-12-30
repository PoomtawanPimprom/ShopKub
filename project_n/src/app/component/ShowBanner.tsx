"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface Banner {
  title: string;
  description: string;
  linkLabel: string;
  href: string;
  image?: string;
}

const ARROW_BUTTON =
  "hidden sm:grid place-items-center absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-gray-900 hover:bg-white press";

export default function ShowBanner({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);
  const banner = banners[current];

  const move = (step: number) =>
    setCurrent((current + step + banners.length) % banners.length);

  return (
    <section
      aria-label="แบนเนอร์"
      className="relative grid grid-cols-5 sm:grid-cols-2 h-52 sm:h-72 overflow-hidden rounded-lg bg-primary text-white"
    >
      <div
        aria-live="polite"
        className="col-span-3 sm:col-span-1 flex flex-col justify-center pl-5 pr-3 sm:pl-20 pb-8 sm:pb-6"
      >
        <div
          key={banner.title}
          className="flex flex-col items-start animate-fade"
        >
          <h2 className="text-2xl sm:text-4xl font-bold leading-snug">
            {banner.title}
          </h2>
          <p className="mt-1 text-base sm:text-xl leading-snug">
            {banner.description}
          </p>
          <Link
            href={banner.href}
            className="mt-3 sm:mt-5 inline-flex items-center min-h-[44px] px-4 sm:px-6 rounded-lg bg-white text-primary font-semibold hover:bg-gray-100 press"
          >
            {banner.linkLabel}
          </Link>
        </div>
      </div>
      {banner.image && (
        <img
          key={banner.image}
          src={banner.image}
          alt=""
          className="col-span-2 sm:col-span-1 w-full h-full min-h-0 object-cover animate-fade"
        />
      )}

      <button
        type="button"
        aria-label="แบนเนอร์ก่อนหน้า"
        onClick={() => move(-1)}
        className={cn(ARROW_BUTTON, "left-4")}
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        aria-label="แบนเนอร์ถัดไป"
        onClick={() => move(1)}
        className={cn(ARROW_BUTTON, "right-4")}
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div className="absolute bottom-0 left-2 sm:left-[4.25rem] flex">
        {banners.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-label={`แบนเนอร์ ${title}`}
            aria-current={index === current}
            onClick={() => setCurrent(index)}
            className="grid place-items-center w-11 h-11"
          >
            <span
              className={cn(
                "w-3 h-3 rounded-full transition-colors",
                index === current ? "bg-white" : "bg-white/50"
              )}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
