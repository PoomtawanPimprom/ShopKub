import { fetchJson } from "../request";

const API_URL = "/api/discount";

export async function getPromotionEnadleAll() {
  const res = await fetchJson("GET", `${API_URL}/checkEnable`);
  return res.json();
}

export async function getPromotionAll() {
  const res = await fetchJson("GET", API_URL);
  if (!res.ok) {
    throw new Error("Failed to fetch discounts");
  }
  return res.json();
}

export async function getPromotionById(id: Number) {
  const res = await fetchJson("GET", `${API_URL}/${id}`);
  return res.json();
}

export const createPromotion = async (data: unknown) => {
  const res = await fetchJson("POST", API_URL, data);
  if (!res.ok) {
    throw new Error("Failed to create discount");
  }
};

export async function updatePromotionById(id: number, updatedData: unknown) {
  const res = await fetchJson("PUT", `${API_URL}/${id}`, updatedData);
  if (!res.ok) {
    throw new Error("Failed to update discount");
  }
  return res.json();
}

export async function deletePromotionById(id: Number) {
  await fetchJson("DELETE", `${API_URL}/${id}`);
}
