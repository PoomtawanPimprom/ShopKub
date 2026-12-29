"use client";
import { Settings, Store } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { CARD, OUTLINE_BUTTON } from "@/app/component/styles";
import { storeInterface } from "@/app/interface/storeInterface";

/** Cover image, logo, name and description of a store. */
export default function StoreHeader({ store }: { store: storeInterface }) {
  const { data: session } = useSession();
  const isOwner = Number(session?.user.id) === store.userId;

  return (
    <section className={`${CARD} overflow-hidden`}>
      {store.imageBackgroundURL && (
        <div className="relative h-40 sm:h-64 lg:h-80">
          <Image
            src={store.imageBackgroundURL}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1280px) 100vw, 1216px"
          />
        </div>
      )}
      <div className="grid gap-4 p-4 sm:flex sm:items-center sm:p-6">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          {store.imageLogoURL ? (
            <img
              src={store.imageLogoURL}
              alt=""
              className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
            />
          ) : (
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-500 dark:bg-zinc-700 dark:text-gray-300 sm:h-28 sm:w-28">
              <Store aria-hidden="true" className="h-10 w-10" />
            </span>
          )}
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold sm:text-3xl">
              {store.name}
            </h1>
            <p className="max-w-prose break-words text-gray-600 dark:text-gray-400">
              {store.description}
            </p>
          </div>
        </div>
        {isOwner && (
          <Link
            href={`/store/manage/${store.id}`}
            className={`${OUTLINE_BUTTON} px-5`}
          >
            <Settings aria-hidden="true" className="h-5 w-5" />
            จัดการร้านค้า
          </Link>
        )}
      </div>
    </section>
  );
}
