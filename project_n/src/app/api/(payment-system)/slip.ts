const EASYSLIP_VERIFY_URL = "https://developer.easyslip.com/api/v1/verify";

// บัญชีของร้านที่ต้องเป็นผู้รับเงินในสลิป
const RECEIVER_ACCOUNT_NAME = "นายภูมิตะวัน พ";

/** The slip is not a valid transfer for the order; answered with a 400. */
export class SlipError extends Error {}

const toSatang = (baht: number) => Math.round(baht * 100);

/**
 * Compares an account number from a slip, such as "xxx-x-x1234-x", with the
 * shop's: the visible digits have to be in the same places.
 */
function matchesAccount(masked: unknown, account: string): boolean {
  if (typeof masked !== "string") return false;
  const shown = masked.toLowerCase().replace(/[^0-9x]/g, "");
  const digits = account.replace(/\D/g, "");
  return (
    shown.length === digits.length &&
    shown.replace(/x/g, "").length >= 3 &&
    [...shown].every((char, i) => char === "x" || char === digits[i])
  );
}

/**
 * Many people share the shortened name on a slip, so the account number is
 * compared too. EASYSLIP_RECEIVER_ACCOUNT holds the shop's bank account and,
 * if used, its PromptPay number, separated by commas.
 */
function isShopAccount(account: any): boolean {
  if (account?.name?.th !== RECEIVER_ACCOUNT_NAME) return false;

  const shopAccounts = (process.env.EASYSLIP_RECEIVER_ACCOUNT ?? "")
    .split(",")
    .filter((value) => value.trim());
  if (shopAccounts.length === 0) {
    console.warn(
      "EASYSLIP_RECEIVER_ACCOUNT is not set: slips are only checked by the receiver's name."
    );
    return true;
  }
  return shopAccounts.some(
    (shopAccount) =>
      matchesAccount(account.bank?.account, shopAccount) ||
      matchesAccount(account.proxy?.account, shopAccount)
  );
}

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
    isShopAccount(slip.receiver?.account) &&
    amount > 0 &&
    toSatang(slip.amount?.amount) === toSatang(amount) &&
    new Date(slip.date).getTime() >= orderTime;
  if (!isValid) throw new SlipError("โปรดใส่สลิปให้ถูกต้อง");

  return slip.transRef;
}
