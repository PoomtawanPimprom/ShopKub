import { userInterface } from "@/app/interface/userInterface";

/** Placeholder profile shown until the real user has been fetched. */
export const createEmptyUser = (): userInterface => ({
  id: 0,
  name: "",
  username: "",
  password: "",
  email: "",
  mobile: "",
  birthdate: new Date(),
  profile: "",
  saler: false,
  genderId: 0,
  roleId: 0,
  userStatusId: 0,
  resetToken: "",
  resetTokenExp: new Date(),
});
