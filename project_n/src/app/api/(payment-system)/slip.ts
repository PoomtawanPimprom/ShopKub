const EASYSLIP_VERIFY_URL = "https://developer.easyslip.com/api/v1/verify";

// บัญชีของร้านที่ต้องเป็นผู้รับเงินในสลิป
const RECEIVER_ACCOUNT_NAME = "นายภูมิตะวัน พ";

// Payment.moneySlip is a VARCHAR(191).
const MONEY_SLIP_MAX_LENGTH = 191;

/** The slip is not a valid transfer for the order; answered with a 400. */
export class SlipError extends Error {}

const toSatang = (baht: number) => Math.round(baht * 100);

/**
 * Checks with EasySlip that the slip pays `amount` to the shop and was made
 * after the order was created. Returns the bank's transaction reference.
 */
export async function verifySlip(
  file: unknown,
  amount: number,
  orderCreatedAt: Date
): Promise<string> {
  if (!(file instanceof File)) throw new SlipError("โปรดใส่รูป");

  const body = new FormData();
  body.append("file", file);
  const response = await fetch(EASYSLIP_VERIFY_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.EASYSLIP_TOKEN}` },
    body,
  });
  // 400 and 404: the image is not a slip that EasySlip can find.
  if (!response.ok && ![400, 404].includes(response.status)) {
    throw new Error("Failed to verify slip");
  }
  const slip = response.ok ? (await response.json())?.data : null;

  // Bank times have no milliseconds, so compare whole seconds.
  const orderTime = Math.floor(orderCreatedAt.getTime() / 1000) * 1000;
  const isValid =
    typeof slip?.transRef === "string" &&
    slip.transRef !== "" &&
    slip.receiver?.account?.name?.th === RECEIVER_ACCOUNT_NAME &&
    amount > 0 &&
    toSatang(slip.amount?.amount) === toSatang(amount) &&
    new Date(slip.date).getTime() >= orderTime;
  if (!isValid) throw new SlipError("โปรดใส่สลิปให้ถูกต้อง");

  return slip.transRef;
}

/** Ending of Payment.moneySlip that records which slip paid for the order. */
export const slipMarker = (transRef: string) => `#${transRef}`;

/**
 * Adds the slip's marker to its image URL. A URL that would become too long
 * for the column loses its query string (the Firebase download token).
 */
export function markMoneySlip(url: string | null, transRef: string): string {
  const marker = slipMarker(transRef);
  const [imageUrl] = (url ?? "").split("#");
  if (imageUrl.length + marker.length <= MONEY_SLIP_MAX_LENGTH) {
    return imageUrl + marker;
  }
  const [path] = imageUrl.split("?");
  return path.slice(0, MONEY_SLIP_MAX_LENGTH - marker.length) + marker;
}
