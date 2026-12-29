export const formatBaht = (amount: number): string =>
  `฿${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/** For example "29 ธ.ค. 2569". */
export const formatThaiDate = (date: Date | string): string =>
  new Date(date).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  });

interface AddressParts {
  houseNo: string;
  moo?: string | null;
  subDistrict?: string | null;
  district: string;
  province: string;
  postalCode: string;
}

export function formatAddress(address: AddressParts): string {
  const isBangkok = address.province === "กรุงเทพมหานคร";
  // Bangkok's district names already start with "เขต".
  const district = address.district.replace(/^เขต/, "");

  return [
    address.houseNo,
    address.moo && `ม.${address.moo}`,
    address.subDistrict &&
      `${isBangkok ? "แขวง" : "ต."}${address.subDistrict}`,
    isBangkok ? `เขต${district}` : `อ.${address.district}`,
    isBangkok ? address.province : `จ.${address.province}`,
    address.postalCode,
  ]
    .filter(Boolean)
    .join(" ");
}

/** For example "เขียวเข้ม / L", or "" for a product without options. */
export const formatVariant = (item: {
  color?: string | null;
  size?: string | null;
}): string => [item.color, item.size].filter(Boolean).join(" / ");
