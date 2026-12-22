import { fetchJson } from "../request";

export async function getUsedDiscount() {
  const res = await fetchJson("GET", "/api/useddiscount");
  if (!res.ok) {
    throw new Error("Failed to fetch discounts");
  }
  return res.json();
}
