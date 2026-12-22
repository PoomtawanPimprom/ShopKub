import { AuthError, requireUser, type CurrentUser } from "@/lib/api/auth";
import { RoleId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

const forbidden = () => new AuthError(403, "ไม่มีสิทธิ์เข้าถึงข้อมูลนี้");

/** Lets only the user themselves through; not even an admin. */
export async function requireSelf(userId: number): Promise<void> {
  const user = await requireUser();
  if (user.id !== userId) throw forbidden();
}

/** The current role of a user, or undefined when there is no such user. */
export async function getRoleId(userId: number): Promise<number | undefined> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { roleId: true },
  });
  return user?.roleId;
}

/** Only a super admin may act when one of the roles involved is super admin. */
export function requireRoleManager(
  admin: CurrentUser,
  ...roleIds: (number | undefined)[]
): void {
  if (
    admin.roleId !== RoleId.SuperAdmin &&
    roleIds.some((roleId) => Number(roleId) === RoleId.SuperAdmin)
  ) {
    throw forbidden();
  }
}
