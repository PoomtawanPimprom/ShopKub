import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { fetchJson } from "../request";

const API_URL = "/api/address";

export const getUserAddress = async (id: Number) => {
  const res = await fetchJson("GET", `${API_URL}/${id}`);
  if (!res.ok) {
    throw new Error("Failed to fetch user address");
  }
  return res.json();
};

export const updateUserAddress = async (
  id: Number,
  updatedData: Partial<userAddressInterface>
) => {
  const res = await fetchJson("PUT", `${API_URL}/${id}`, updatedData);
  if (!res.ok) {
    throw new Error("Failed to update address");
  }
  return res.json();
};

/** Resolves to the error body when the request fails and to undefined when it succeeds. */
export const createAddress = async (data: unknown) => {
  const res = await fetchJson("POST", API_URL, data);
  if (!res.ok) {
    return res.json();
  }
};

export const deleteAddress = async (id: Number) => {
  await fetchJson("DELETE", `${API_URL}/${id}`);
};
