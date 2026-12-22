import { fetchJson } from "../request";

export async function getUsedDiscount() {
  const res = await fetchJson("GET", "/api/useddiscount");
  return res.json();
}
