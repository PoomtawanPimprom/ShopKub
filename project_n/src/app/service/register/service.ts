import { fetchJson } from "../request";

const API_URL = "/api/register";

export async function createUser(data: unknown) {
  const res = await fetchJson("POST", API_URL, data);
  return res.json();
}
