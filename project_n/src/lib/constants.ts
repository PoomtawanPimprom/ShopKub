// Primary keys of the lookup rows created by prisma/seed.ts.

export const OrderStatusId = {
  InProgress: 1,
  Completed: 2,
  Cancelled: 3,
} as const;

export const OrderItemStatusId = {
  Unpaid: 1,
  ToShip: 2,
  Received: 3,
  Cancelled: 4,
} as const;

export const PaymentStatusId = {
  Unpaid: 1,
  Paid: 2,
} as const;

export const AddressStatusId = {
  Normal: 1,
  Default: 2,
} as const;

export const WithdrawalStatusId = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
} as const;

/** Values of OrderItem.Already_withdrawn (a plain column, not a lookup table). */
export const WithdrawnState = {
  NotWithdrawn: 0,
  Requested: 1,
  Withdrawn: 2,
} as const;

export const RoleId = {
  User: 1,
  Admin: 2,
  SuperAdmin: 3,
} as const;
