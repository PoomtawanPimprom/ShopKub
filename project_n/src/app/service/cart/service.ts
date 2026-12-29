import { fetchJson, request } from "../request";

const API_URL = "/api/cart";

// id = userId
export async function getCartById(id: number) {
  const res = await fetchJson("GET", `${API_URL}/${id}`);
  if (!res.ok) {
    throw new Error("Failed to fetch cart");
  }
  return res.json();
}

// id = userId
export async function getCountCartById(id: number) {
  const res = await fetchJson("GET", `/api/countCart/${id}`, undefined, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch cart count: ${res.statusText}`);
  }
  return res.json();
}

export const createCart = async (data: unknown) => {
  const res = await fetchJson("POST", API_URL, data);
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.message);
  }
};

// id = cartItemId
export function updateCartById(id: number, updatedData: unknown) {
  return request(
    "PUT",
    `${API_URL}/${id}`,
    "Failed to update cart",
    updatedData
  );
}

// id = cartItemId
export async function deleteCartById(id: Number) {
  await fetchJson("DELETE", `${API_URL}/${id}`);
}
