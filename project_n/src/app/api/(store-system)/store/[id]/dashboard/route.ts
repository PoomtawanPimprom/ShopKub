import { NextResponse } from "next/server";
import { requireStoreOwner } from "@/lib/api/auth";
import { withErrorHandler } from "@/lib/api/routeHandler";
import prisma from "@/lib/prisma/db";

const BEST_SELLER_LIMIT = 5;
const LOW_STOCK_THRESHOLD = 10;

const ordersOfStore = (storeId: number) => ({
  OrderItem: { some: { storeId } },
});

/** Sum of the order totals without their shipping cost. */
async function getTotalRevenue(storeId: number): Promise<number> {
  const orders = await prisma.orderDetail.findMany({
    where: ordersOfStore(storeId),
    select: {
      total: true,
      transport: { select: { transportPrice: true } },
    },
  });
  const revenue = orders.reduce((sum, order) => {
    const net = (order.total ?? 0) - (order.transport?.transportPrice ?? 0);
    return sum + net;
  }, 0);
  return revenue || 0;
}

function countOrders(storeId: number) {
  return prisma.orderDetail.count({ where: ordersOfStore(storeId) });
}

async function getBestSellingProducts(storeId: number) {
  const bestSellers = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: { storeId },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: BEST_SELLER_LIMIT,
  });
  const products = await prisma.product.findMany({
    where: { id: { in: bestSellers.map((item) => item.productId) } },
    select: { id: true, name: true },
  });

  return bestSellers.map((item) => ({
    ...item,
    name:
      products.find((product) => product.id === item.productId)?.name ||
      "ไม่พบชื่อสินค้า",
  }));
}

function getLowStockProducts(storeId: number) {
  return prisma.inventory.findMany({
    where: {
      quantity: { lte: LOW_STOCK_THRESHOLD },
      product: { storeID: storeId },
    },
    select: {
      id: true,
      product: { select: { name: true } },
      quantity: true,
      size: true,
      color: true,
    },
  });
}

/** Order totals by creation time, for the sales chart. */
function getSalesData(storeId: number) {
  return prisma.orderDetail.groupBy({
    by: ["createdAt"],
    where: ordersOfStore(storeId),
    _sum: { total: true },
    orderBy: { createdAt: "asc" },
  });
}

export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  const storeId = Number(id);
  await requireStoreOwner(storeId);
  if (isNaN(storeId)) {
    return new NextResponse("Invalid store ID", { status: 400 });
  }

  return NextResponse.json(
    {
      totalRevenue: await getTotalRevenue(storeId),
      totalOrders: await countOrders(storeId),
      bestSellingProductsWithNames: await getBestSellingProducts(storeId),
      lowStockProducts: await getLowStockProducts(storeId),
      salesData: await getSalesData(storeId),
    },
    { status: 200 }
  );
});
