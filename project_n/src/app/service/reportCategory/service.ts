import { request } from "../request";

export function getAllReportCategories(): Promise<any> {
  return request(
    "GET",
    "/api/reportcategory",
    "ไม่สามารถดึงข้อมูลประเภทรายงานได้"
  );
}
