import { request } from "../request";

const API_URL = "/api/inventory";

export function getInventoryByProductId(prodectId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/product/${prodectId}`,
    "ไม่สามารถดึงข้อมูลสินค้าจากคลังได้"
  );
}

export function getInventoriesByProductId(
  productId: number,
  query: string
): Promise<any> {
  return request(
    "GET",
    `${API_URL}/${productId}?${query}`,
    "ไม่สามารถดึงข้อมูลสินค้าจากคลังได้"
  );
}

export function updateInventoryByInventoryId(
  InvenId: number,
  invenData: unknown
): Promise<any> {
  return request(
    "PUT",
    `${API_URL}/${InvenId}`,
    "ไม่สามารถอัปเดตข้อมูลคลังสินค้าได้",
    invenData
  );
}

export function deleteInventoryByInventoryId(InvenId: number): Promise<any> {
  return request(
    "DELETE",
    `${API_URL}/${InvenId}`,
    "ไม่สามารถลบข้อมูลคลังสินค้าได้"
  );
}
