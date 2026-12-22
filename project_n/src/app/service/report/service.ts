import { request } from "../request";

const API_URL = "/api/report";

export function getAllReport(query: string): Promise<any> {
  return request(
    "GET",
    `${API_URL}?${query}`,
    "ไม่สามารถดึงข้อมูลรายงานทั้งหมดได้"
  );
}

export function createReport(data: unknown): Promise<any> {
  return request("POST", API_URL, "เกิดข้อผิดพลาดในการสร้างรายงาน", data);
}

export function getReportById(reportId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/${reportId}`,
    "ไม่สามารถดึงข้อมูลรายงานตาม ID ได้"
  );
}

export function updateReportById(reportId: number, data: unknown): Promise<any> {
  return request(
    "PUT",
    `${API_URL}/${reportId}`,
    "เกิดข้อผิดพลาดในการอัปเดตรายงาน",
    data
  );
}

export function deleteReportById(reportId: number): Promise<any> {
  return request("DELETE", `${API_URL}/${reportId}`, "ไม่สามารถลบรายงานได้");
}

export function getAllReportByUserId(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/user/${userId}`,
    "ไม่สามารถดึงข้อมูลรายงานของผู้ใช้ได้"
  );
}
