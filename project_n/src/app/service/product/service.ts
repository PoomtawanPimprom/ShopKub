import { request } from "../request";

const API_URL = "/api/product";

export function CreateProduct(data: unknown): Promise<any> {
  return request("POST", API_URL, "เกิดข้อผิดพลาดในการสร้างสินค้า", data);
}

export function getAllProduct(): Promise<any> {
  return request("GET", API_URL, "ไม่สามารถดึงข้อมูลสินค้าทั้งหมดได้");
}

export function getProductById(id: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/${id}`,
    "ไม่สามารถดึงข้อมูลสินค้าตาม ID ได้"
  );
}

export function getProductsByStoreId(
  storeId: number,
  query?: string
): Promise<any> {
  return request(
    "GET",
    `/api/store/product/${storeId}?${query}`,
    "ไม่สามารถดึงข้อมูลสินค้าของร้านตาม Store ID ได้"
  );
}

export function updateProductById(id: number, data: unknown): Promise<any> {
  return request(
    "PUT",
    `${API_URL}/${id}`,
    "ไม่สามารถอัปเดตข้อมูลสินค้าตาม ID ได้",
    data
  );
}

export function deleteProductById(id: number): Promise<any> {
  return request("DELETE", `${API_URL}/${id}`, "ไม่สามารถลบสินค้าตาม ID ได้");
}
