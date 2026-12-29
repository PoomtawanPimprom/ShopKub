"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { getInfomationForDashboardByStoreID } from "@/app/service/store/service";
import { formatBaht, formatThaiDate, formatVariant } from "@/lib/format";
import StorePage from "../../StorePage";
import { useSession } from "next-auth/react";

const BOX = "min-w-0 rounded-lg border p-4 dark:border-zinc-700";
const MAX_LOW_STOCK_ROWS = 8;
const AXIS_TEXT = { fontSize: 14, fill: "currentColor" };

interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  bestSellingProductsWithNames: { name: string; _sum: { quantity: number } }[];
  lowStockProducts: {
    id: number;
    quantity: number;
    size?: string | null;
    color?: string | null;
    product: { name: string };
  }[];
  salesData: { createdAt: string; _sum: { total: number } }[];
}

function QuantityList({
  rows,
  emptyText,
}: {
  rows: { name: string; quantity: number }[];
  emptyText: string;
}) {
  if (rows.length === 0) {
    return <p className="mt-2 text-gray-600 dark:text-gray-400">{emptyText}</p>;
  }
  return (
    <ul className="mt-1 divide-y dark:divide-zinc-700">
      {rows.map(({ name, quantity }, index) => (
        <li key={index} className="flex justify-between gap-4 py-2">
          <span className="min-w-0 break-words">{name}</span>
          <span className="shrink-0 font-semibold tabular-nums">
            {quantity} ชิ้น
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard(props: { params: Promise<{ id: number }> }) {
  const {data:session} = useSession()
  const params = use(props.params);
  const storeID = params.id;
  const [data, setData] = useState<DashboardData>({
    totalRevenue: 0,
    totalOrders: 0,
    bestSellingProductsWithNames: [],
    lowStockProducts: [],
    salesData: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchdata = async () => {
    try {
      if(session?.user.storeId === null || session?.user.storeId ===undefined ){
        return null
      }
      const res = await getInfomationForDashboardByStoreID(Number(session?.user.storeId));
      setData(res);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchdata();
  }, []);

  // The API lists every order time, so orders of the same day are added up here.
  const revenueByDay = new Map<string, number>();
  [...data.salesData]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .forEach(({ createdAt, _sum }) => {
      const day = formatThaiDate(createdAt);
      revenueByDay.set(day, (revenueByDay.get(day) ?? 0) + (_sum.total ?? 0));
    });
  const chartData = Array.from(revenueByDay, ([date, revenue]) => ({
    date,
    revenue,
  }));

  if (isLoading) {
    return (
      <StorePage storeId={storeID} title="แดชบอร์ด">
        <p
          role="status"
          className="py-12 text-center text-lg text-gray-600 dark:text-gray-400"
        >
          กำลังโหลด...
        </p>
      </StorePage>
    );
  }

  return (
    <StorePage storeId={storeID} title="แดชบอร์ด">
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className={BOX}>
          <dt className="text-gray-600 dark:text-gray-400">ยอดขายรวม</dt>
          <dd className="text-3xl font-bold tabular-nums">
            {formatBaht(data.totalRevenue ?? 0)}
          </dd>
        </div>
        <div className={BOX}>
          <dt className="text-gray-600 dark:text-gray-400">จำนวนคำสั่งซื้อ</dt>
          <dd className="text-3xl font-bold tabular-nums">
            {data.totalOrders.toLocaleString("en-US")}
          </dd>
        </div>
      </dl>

      <section className={`${BOX} mt-4`}>
        <h2 className="text-lg font-bold">ยอดขายรายวัน</h2>
        {chartData.length === 0 ? (
          <p className="py-8 text-center text-gray-600 dark:text-gray-400">
            ยังไม่มียอดขาย
          </p>
        ) : (
          <div className="mt-4 text-gray-600 dark:text-gray-400">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} margin={{ left: 0, right: 0 }}>
                <CartesianGrid
                  vertical={false}
                  stroke="currentColor"
                  strokeOpacity={0.2}
                />
                <XAxis
                  dataKey="date"
                  tick={AXIS_TEXT}
                  tickLine={false}
                  stroke="currentColor"
                />
                <YAxis
                  width={72}
                  tick={AXIS_TEXT}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatBaht}
                />
                <Tooltip
                  cursor={{ fill: "currentColor", fillOpacity: 0.1 }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    color: "hsl(var(--popover-foreground))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "inherit" }}
                  formatter={(value) => [formatBaht(Number(value)), "ยอดขาย"]}
                />
                <Bar
                  dataKey="revenue"
                  name="ยอดขาย"
                  fill="hsl(var(--brand))"
                  maxBarSize={64}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className={BOX}>
          <h2 className="text-lg font-bold">สินค้าขายดี</h2>
          <QuantityList
            rows={data.bestSellingProductsWithNames.map((item) => ({
              name: item.name,
              quantity: item._sum.quantity,
            }))}
            emptyText="ยังไม่มีสินค้าที่ขายได้"
          />
        </section>
        <section className={BOX}>
          <h2 className="text-lg font-bold">สินค้าใกล้หมด</h2>
          <QuantityList
            rows={[...data.lowStockProducts]
              .sort((a, b) => a.quantity - b.quantity)
              .slice(0, MAX_LOW_STOCK_ROWS)
              .map((item) => ({
                name: [item.product.name, formatVariant(item)]
                  .filter(Boolean)
                  .join(" "),
                quantity: item.quantity,
              }))}
            emptyText="ไม่มีสินค้าใกล้หมด"
          />
          {data.lowStockProducts.length > MAX_LOW_STOCK_ROWS && (
            <Link
              href={`/store/manage/inventory/${storeID}`}
              className="inline-flex min-h-[44px] items-center font-medium text-brand underline-offset-4 hover:underline"
            >
              ดูคลังสินค้าทั้งหมด
            </Link>
          )}
        </section>
      </div>
    </StorePage>
  );
}
