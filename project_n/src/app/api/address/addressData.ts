import type { Prisma } from "@prisma/client";
import { AddressStatusId } from "@/lib/constants";
import prisma from "@/lib/prisma/db";

/** Picks the editable address columns out of a request body. */
export function toAddressData({
  fullName,
  houseNo,
  moo,
  province,
  district,
  subDistrict,
  postalCode,
  mobile,
  addressStatusId,
}: Prisma.UserAddressUncheckedCreateInput) {
  return {
    fullName,
    houseNo,
    moo,
    province,
    district,
    subDistrict,
    postalCode,
    mobile,
    addressStatusId,
  };
}

/** Clears the default flag of the default addresses that match the filter. */
export function clearDefaultAddresses(filter: Prisma.UserAddressWhereInput) {
  return prisma.userAddress.updateMany({
    where: { ...filter, addressStatusId: AddressStatusId.Default },
    data: { addressStatusId: AddressStatusId.Normal },
  });
}
