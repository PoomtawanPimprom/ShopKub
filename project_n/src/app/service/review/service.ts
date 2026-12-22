import { request } from "../request";

const API_URL = "/api/review";

export function createReview(data: unknown): Promise<any> {
  return request("POST", API_URL, "เกิดข้อผิดพลาดในการสร้างรีวิว", data);
}

export function getReviewByProductId(productId: number): Promise<any> {
  return request("GET", `${API_URL}/${productId}`, "ไม่สามารถดึงข้อมูลรีวิวได้");
}

export function deleteReviewById(reportId: number): Promise<any> {
  return request("DELETE", `${API_URL}/${reportId}`, "ไม่สามารถลบรีวิวได้");
}
