import { request } from "../request";

const API_URL = "/api/withdrawal-request";
const SERVER_ERROR = "เกิดข้อผิดพลาดจากเซิฟเวอร์";

export function createWithDrawalReq(data: unknown) {
  return request("POST", API_URL, SERVER_ERROR, data);
}

/** Withdrawal history of a store. */
export function getWithDrawalByStoreId(storeId: number | string) {
  return request("GET", `${API_URL}/store/${storeId}`, SERVER_ERROR);
}

/** Amount the store can still withdraw. */
export function getAmountByStoreId(storeId: number | string) {
  return request("GET", `${API_URL}/${storeId}`, SERVER_ERROR);
}

export function getAllDrawalRequestToApprove() {
  return request("GET", API_URL, SERVER_ERROR);
}

export function updateApproveStatusDrawal(
  requestId: number | string,
  adminId: number | string
) {
  return request(
    "PUT",
    `${API_URL}/${requestId}/approve?status=update`,
    SERVER_ERROR,
    { approvedById: adminId }
  );
}

export function updateRejectStatusDrawal(
  requestId: number | string,
  adminId: number | string,
  message: string
) {
  return request(
    "PUT",
    `${API_URL}/${requestId}/approve?status=reject`,
    SERVER_ERROR,
    { approvedById: adminId, message }
  );
}
