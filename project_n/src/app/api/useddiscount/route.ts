import { NextResponse } from "next/server";
import { requireSelfOrAdmin, requireUser } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

// Active coupons that the user has not used yet: the logged-in user, or ?userId=
export const GET = withErrorHandler(async (request) => {
  const requestedId = request.nextUrl.searchParams.get("userId");
  const user = await (requestedId
    ? requireSelfOrAdmin(requestedId)
    : requireUser());
  const userId = requestedId ? Number(requestedId) : user.id;

  const activeCoupons = await prisma.discount.findMany({
    where: { isActive: true },
  });
  const ordersWithCoupon = await prisma.orderDetail.findMany({
    where: {
      userId,
      discountId: { in: activeCoupons.map((coupon) => coupon.id) },
    },
  });

  const usedCouponIds = new Set(
    ordersWithCoupon.map((order) => order.discountId)
  );
  return NextResponse.json(
    activeCoupons.filter((coupon) => !usedCouponIds.has(coupon.id))
  );
}, jsonError({ message: "เกิดข้อผิดพลาด" }));
