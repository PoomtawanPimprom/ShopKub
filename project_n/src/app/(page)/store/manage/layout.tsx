import { PAGE_BACKGROUND } from "@/app/component/styles";

export default function StoreManageLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className={PAGE_BACKGROUND}>{children}</div>;
}
