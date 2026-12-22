import { request } from "../../request";

export function updateRoleById(
  id: string | number,
  roleId: unknown
): Promise<any> {
  return request(
    "PUT",
    `/api/profile/${id}/role`,
    "ไม่สามารถอัปเดตบทบาทของผู้ใช้ได้",
    roleId
  );
}
