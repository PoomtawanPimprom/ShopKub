import { fetchJson } from "../request";

export async function GetAllPaymentStatus() {
  const res = await fetchJson("GET", "/api/paymentStatus");
  return res.json();
}
