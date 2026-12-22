import { request } from "../request";

export function GetAllOrderStatus(): Promise<any> {
  return request(
    "GET",
    "/api/orderStatus",
    "ไม่สามารถดึงข้อมูลสถานะคำสั่งซื้อได้"
  );
}
