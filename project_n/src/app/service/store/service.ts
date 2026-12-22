import { request } from "../request";

const API_URL = "/api/store";

export function CreateStore(data: unknown): Promise<any> {
  return request("POST", API_URL, "เกิดข้อผิดพลาดในการสร้างร้านค้า", data);
}

export function getStoreByID(storeID: number): Promise<any> {
  return request("GET", `${API_URL}/${storeID}`, "ไม่สามารถดึงข้อมูลร้านค้าได้");
}

export function updateStoreById(storeID: number, data: unknown): Promise<any> {
  return request(
    "PUT",
    `${API_URL}/${storeID}`,
    "เกิดข้อผิดพลาดในการอัปเดตร้านค้า",
    data
  );
}

export function deleteListById(storeID: number): Promise<any> {
  return request(
    "DELETE",
    `${API_URL}/${storeID}`,
    "เกิดข้อผิดพลาดในการลบร้านค้า"
  );
}

export function checkUserCreatedStore(userId: number): Promise<any> {
  return request(
    "GET",
    `/api/checkStore/${userId}`,
    "ไม่สามารถตรวจสอบร้านค้าของผู้ใช้ได้"
  );
}

export function getInfomationForDashboardByStoreID(
  storeID: number
): Promise<any> {
  return request(
    "GET",
    `${API_URL}/${storeID}/dashboard`,
    "ไม่สามารถดึงข้อมูล Dashboard ของร้านค้าได้"
  );
}
