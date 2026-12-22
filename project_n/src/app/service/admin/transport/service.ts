import { request } from "../../request";

const API_URL = "/api/transport";

export function getAllTransport() {
  return request("GET", API_URL, "ไม่สามารถดึงข้อมูลการขนส่งได้");
}

export function createTransport(data: unknown) {
  return request(
    "POST",
    `${API_URL}/`,
    "ไม่สามารถสร้างข้อมูลการขนส่งได้",
    data
  );
}

export function deleteTransportByTransportId(id: number) {
  return request("DELETE", `${API_URL}/${id}`, "ไม่สามารถลบข้อมูลการขนส่งได้");
}
