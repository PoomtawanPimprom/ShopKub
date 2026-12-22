import type { Prisma } from "@prisma/client";

type UserBody = Omit<Prisma.UserUncheckedCreateInput, "birthdate"> & {
  birthdate: string;
};

/** Picks the user columns out of a request body. */
export function toUserData({
  name,
  username,
  password,
  email,
  mobile,
  birthdate,
  profile,
  saler,
  resetToken,
  resetTokenExp,
  genderId,
  roleId,
  userStatusId,
}: UserBody) {
  return {
    name,
    username,
    password,
    email,
    mobile,
    birthdate: new Date(birthdate),
    profile,
    saler,
    resetToken,
    resetTokenExp,
    genderId,
    roleId,
    userStatusId,
  };
}
