import { fetchJson } from "../request";

export async function updatePassword(
  id: number,
  data: { passwordCurrent: string; passwordNew: string }
) {
  const res = await fetchJson("PUT", `/api/password/${id}/`, data);
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.error || "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน");
  }
  return body;
}
