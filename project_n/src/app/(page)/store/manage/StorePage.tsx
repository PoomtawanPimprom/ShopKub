import { CARD, SIDE_MENU_PAGE } from "@/app/component/styles";
import StoreSideBar from "./StoreSideBar";

interface StorePageProps {
  storeId: number | string;
  title: string;
  /** Shown on the right of the title. */
  action?: React.ReactNode;
  children: React.ReactNode;
}

/** Side menu and content box of the store management pages. */
export default function StorePage({
  storeId,
  title,
  action,
  children,
}: StorePageProps) {
  return (
    <div className={SIDE_MENU_PAGE}>
      <StoreSideBar storeId={storeId.toString()} />
      <div className={`${CARD} animate-appear w-full min-w-0 flex-1 p-4 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          {action}
        </div>
        {children}
      </div>
    </div>
  );
}
