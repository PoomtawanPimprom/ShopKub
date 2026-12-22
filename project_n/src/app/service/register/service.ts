import { fetchJson } from "../request";

const API_URL = "http://localhost:3000/api/register";

export async function createUser(data: unknown) {
  const res = await fetchJson("POST", API_URL, data);
  return res.json();
}
