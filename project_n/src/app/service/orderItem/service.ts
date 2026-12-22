import { request } from "../request";

const API_URL = "/api/orderItem";

export function GetAllOrderDetailToPay(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/toPay/${userId}`,
    "ไม่สามารถดึงข้อมูลคำสั่งซื้อที่ต้องชำระเงินได้"
  );
}

export function GetAllOrderItemsWaitToShip(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/waitToShip/${userId}`,
    "ไม่สามารถดึงข้อมูลคำสั่งซื้อที่รอการจัดส่งได้"
  );
}

export function GetAllOrderItemsToRecevie(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/toReceive/${userId}`,
    "ไม่สามารถดึงข้อมูลคำสั่งซื้อที่รอรับได้"
  );
}

// The API reads this id as an orderItemId, not a userId.
export function updateStatusOrderItemsToRecevie(userId: number): Promise<any> {
  return request(
    "PUT",
    `${API_URL}/toReceive/${userId}`,
    "ไม่สามารถอัปเดตสถานะคำสั่งซื้อที่รอรับได้",
    {}
  );
}

export function GetAllOrderItemsComplete(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/complete/${userId}`,
    "ไม่สามารถดึงข้อมูลคำสั่งซื้อที่เสร็จสมบูรณ์ได้"
  );
}

export function GetAllOrderItemsCancel(userId: number): Promise<any> {
  return request(
    "GET",
    `${API_URL}/cancel/${userId}`,
    "ไม่สามารถดึงข้อมูลคำสั่งซื้อที่ถูกยกเลิกได้"
  );
}
