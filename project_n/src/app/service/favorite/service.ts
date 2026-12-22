import { request } from "../request";

const API_URL = "/api/favorite";

export function createFavorite(data: unknown): Promise<any> {
  return request("POST", API_URL, "ไม่สามารถสร้างรายการโปรดได้", data);
}

export function getFavoriteByProductIdAndUserId(
  productId: unknown,
  userId: unknown
): Promise<any> {
  return request(
    "GET",
    `${API_URL}/${productId}/${userId}`,
    "ไม่สามารถดึงข้อมูลรายการโปรดได้"
  );
}

export function getAllFavoriteByUserID(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/${userId}`,
    "ไม่สามารถดึงรายการโปรดทั้งหมดได้"
  );
}

export async function deleteFavoriteByid(favoriteId: unknown): Promise<void> {
  await request(
    "DELETE",
    `${API_URL}/${favoriteId}`,
    "ไม่สามารถลบรายการโปรดได้"
  );
}
