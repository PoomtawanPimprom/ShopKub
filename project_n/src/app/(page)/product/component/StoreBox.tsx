import { Store } from "lucide-react";
import Link from "next/link";
import { CARD, OUTLINE_BUTTON } from "@/app/component/styles";
import { storeInterface } from "@/app/interface/storeInterface";

interface prop {
  store: storeInterface;
}

const StoreBox = ({ store }: prop) => {
  return (
    <section className={`${CARD} p-4 sm:p-6 flex flex-wrap items-center gap-4`}>
      {store.imageLogoURL ? (
        <img
          src={store.imageLogoURL}
          alt=""
          className="w-[72px] h-[72px] rounded-xl object-cover"
        />
      ) : (
        <span className="grid place-items-center w-[72px] h-[72px] rounded-xl bg-gray-100 text-gray-500 dark:bg-zinc-700 dark:text-gray-300">
          <Store aria-hidden="true" className="w-8 h-8" />
        </span>
      )}
      <div className="flex-1 min-w-[140px]">
        <h2 className="text-xl font-bold break-words">{store.name}</h2>
        <p className="line-clamp-2 break-words text-gray-600 dark:text-gray-400">
          {store.description}
        </p>
      </div>
      <Link href={`/store/${store.id}`} className={`${OUTLINE_BUTTON} px-5`}>
        เข้าชมร้าน
      </Link>
    </section>
  );
};

export default StoreBox;
