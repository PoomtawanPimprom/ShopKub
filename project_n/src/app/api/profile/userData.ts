import type { Prisma } from "@prisma/client";

/** The user columns an API may return: everything but the password and the reset token. */
export const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  mobile: true,
  birthdate: true,
  profile: true,
  saler: true,
  genderId: true,
  roleId: true,
  userStatusId: true,
} satisfies Prisma.UserSelect;

type UserBody = Omit<Prisma.UserUncheckedCreateInput, "birthdate"> & {
  birthdate?: string | null;
};

/** Picks the columns users may change on their own profile out of a request body. */
export function toProfileData({
  name,
  username,
  email,
  mobile,
  birthdate,
  profile,
  genderId,
}: UserBody) {
  return {
    name,
    username,
    email,
    mobile,
    // Without the check, no birthdate would be saved as 1970-01-01.
    birthdate: birthdate ? new Date(birthdate) : birthdate,
    profile,
    genderId,
  };
}

/** Like toProfileData, plus the columns only an admin may set. */
export function toUserData(body: UserBody) {
  const { password, saler, roleId, userStatusId } = body;
  return { ...toProfileData(body), password, saler, roleId, userStatusId };
}
