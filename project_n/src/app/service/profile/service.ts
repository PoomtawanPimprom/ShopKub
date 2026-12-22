import { fetchJson } from "../request";

const API_URL = "/api/profile";

export async function getUserById(id: number) {
  const res = await fetchJson("GET", `${API_URL}/${id}`);
  return res.json();
}

export async function updateUserById(id: number, updatedData: unknown) {
  const res = await fetchJson("PUT", `${API_URL}/${id}`, updatedData);
  if (!res.ok) {
    throw new Error("Failed to update user");
  }
  return res.json();
}
