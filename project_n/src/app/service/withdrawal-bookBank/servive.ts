import { request } from "../request";

const API_URL = "/api/withdrawal-bookBank";
const SERVER_ERROR = "เกิดข้อผิดพลาดจากเซิฟเวอร์";

export function createBookBank(data: unknown) {
  return request("POST", API_URL, SERVER_ERROR, data);
}

export function getAllBookBankByUserId(userId: number) {
  return request("GET", `${API_URL}/${userId}`, SERVER_ERROR);
}

export function updateBookBankById(bookBankId: number, data: unknown) {
  return request("PUT", `${API_URL}/${bookBankId}`, SERVER_ERROR, data);
}

export function deleteBookBankById(bookBankId: number) {
  return request("DELETE", `${API_URL}/${bookBankId}`, SERVER_ERROR);
}

export function updateDefaultBookBank(
  bookBankId: string | number,
  newbookBankId: string | number
) {
  return request("PUT", `/api/bookBankType/${bookBankId}`, SERVER_ERROR, {
    new_id: newbookBankId,
  });
}
