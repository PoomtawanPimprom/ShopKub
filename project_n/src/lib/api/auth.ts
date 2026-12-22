import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/authOptions";
import { RoleId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

/** Thrown by the guards below; `withErrorHandler` answers with its status. */
export class AuthError extends Error {
  constructor(readonly status: 401 | 403, message: string) {
    super(message);
    this.name = "AuthError";
  }

  toResponse(): Response {
    return NextResponse.json({ message: this.message }, { status: this.status });
  }
}

export interface CurrentUser {
  id: number;
  roleId: number;
}

const forbidden = () => new AuthError(403, "ไม่มีสิทธิ์เข้าถึงข้อมูลนี้");

export const isAdmin = (user: CurrentUser): boolean =>
  user.roleId === RoleId.Admin || user.roleId === RoleId.SuperAdmin;

/**
 * The logged-in user, or a 401. The role is read from the database, so that
 * a role change applies at once instead of when the session expires.
 */
export async function requireUser(): Promise<CurrentUser> {
  const session = await getServerSession(authOptions);
  const id = Number(session?.user?.id);
  const user = id
    ? await prisma.user.findUnique({
        where: { id },
        select: { id: true, roleId: true },
      })
    : null;
  if (!user) throw new AuthError(401, "กรุณาเข้าสู่ระบบ");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!isAdmin(user)) throw forbidden();
  return user;
}

/** The logged-in user when `ownerId` is theirs (or they are an admin), else a 403. */
export async function requireSelfOrAdmin(
  ownerId: number | string | null | undefined
): Promise<CurrentUser> {
  const user = await requireUser();
  if (Number(ownerId) !== user.id && !isAdmin(user)) throw forbidden();
  return user;
}

/** The logged-in user when they own the store (or are an admin), else a 403. */
export async function requireStoreOwner(
  storeId: number | string | null | undefined
): Promise<CurrentUser> {
  const user = await requireUser();
  if (isAdmin(user)) return user;
  const store = Number(storeId)
    ? await prisma.store.findUnique({
        where: { id: Number(storeId) },
        select: { userId: true },
      })
    : null;
  if (store?.userId !== user.id) throw forbidden();
  return user;
}
