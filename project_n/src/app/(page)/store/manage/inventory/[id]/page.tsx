"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, use } from "react";
import { getErrorMessage } from "@/app/component/formErrors";
import {
  DANGER_BUTTON,
  OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  TEXT_INPUT,
} from "@/app/component/styles";
import { inventoryInterface } from "@/app/interface/inventoryInterface";
import { productInterface } from "@/app/interface/productInterface";
import {
  deleteInventoryByInventoryId,
  getInventoriesByProductId,
} from "@/app/service/inventory/service";
import { getProductsByStoreId } from "@/app/service/product/service";
import { useToast } from "@/hooks/use-toast";
import { formatBaht, formatVariant } from "@/lib/format";
import { cn } from "@/lib/utils";
import ConfirmDeleteDialog from "../../ConfirmDeleteDialog";
import StorePage from "../../StorePage";

const InventoryByStoreIdPage = (props: { params: Promise<{ id: string }> }) => {
  const params = use(props.params);
  const storeId = Number(params.id);
  const { toast } = useToast();
  const [inventories, setInventories] = useState<inventoryInterface[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  //filter
  const [search, setSearch] = useState("");
  const [sortDate, setSortDate] = useState("desc");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async (sort = sortDate) => {
    setIsLoading(true);
    try {
      const query = new URLSearchParams({ search, sortDate: sort }).toString();
      const products: productInterface[] = await getProductsByStoreId(
        storeId,
        query
      );
      const rows = await Promise.all(
        products.map((product) =>
          getInventoriesByProductId(Number(product.id), query)
        )
      );
      setInventories(rows.flat());
      setSelectedIds([]);
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckboxChange = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    }
  };

  const handleDeleteSelected = async () => {
    setIsDeleting(true);
    try {
      await Promise.all(
        selectedIds.map((id) => deleteInventoryByInventoryId(id)) // ลบทีละ id
      );
      toast({
        variant: "success",
        description: `ลบ ${selectedIds.length} รายการออกจากคลังแล้ว`,
      });
    } catch (error) {
      toast({ variant: "destructive", description: getErrorMessage(error) });
    } finally {
      setIsDeleting(false);
      setIsConfirming(false);
      fetchData();
    }
  };

  return (
    <StorePage
      storeId={storeId}
      title="คลังสินค้า"
      action={
        <Link
          href={`/store/manage/product/${storeId}/create`}
          className={`${PRIMARY_BUTTON} px-5`}
        >
          สร้างสินค้า
        </Link>
      }
    >
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form
          className="flex w-full gap-2 sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            fetchData();
          }}
        >
          <div className="relative min-w-0 flex-1 sm:w-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-gray-500 dark:text-gray-400"
            />
            <input
              type="search"
              aria-label="ค้นหาชื่อสินค้า"
              placeholder="ค้นหาชื่อสินค้า"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${TEXT_INPUT} w-full pl-10`}
            />
          </div>
          <button type="submit" className={`${OUTLINE_BUTTON} px-5`}>
            ค้นหา
          </button>
        </form>
        <select
          aria-label="เรียงตามวันที่เพิ่ม"
          value={sortDate}
          onChange={(e) => {
            setSortDate(e.target.value);
            fetchData(e.target.value);
          }}
          className={TEXT_INPUT}
        >
          <option value="desc">ล่าสุด</option>
          <option value="asc">เก่าสุด</option>
        </select>
        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setIsConfirming(true)}
            className={`${DANGER_BUTTON} px-5 sm:ml-auto`}
          >
            ลบที่เลือก {selectedIds.length} รายการ
          </button>
        )}
      </div>

      {inventories.length === 0 ? (
        <p
          role="status"
          className="py-12 text-center text-lg text-gray-600 dark:text-gray-400"
        >
          {isLoading
            ? "กำลังโหลด..."
            : search
              ? "ไม่พบสินค้าที่ค้นหา"
              : "ยังไม่มีสินค้าในคลัง"}
        </p>
      ) : (
        <table
          aria-busy={isLoading}
          className={cn("mt-4 w-full", isLoading && "opacity-60")}
        >
          <thead>
            <tr className="border-b text-left dark:border-zinc-700 [&>th]:py-2 [&>th]:font-medium [&>th]:text-gray-600 dark:[&>th]:text-gray-400">
              <th className="w-11">
                <span className="sr-only">เลือก</span>
              </th>
              <th>สินค้า</th>
              <th className="w-20 text-right">คงเหลือ</th>
              <th className="hidden w-28 text-right md:table-cell">ราคา</th>
              <th className="w-[72px]">
                <span className="sr-only">แก้ไข</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {inventories.map((item) => {
              const name = [item.product?.name, formatVariant(item)]
                .filter(Boolean)
                .join(" ");
              return (
                <tr key={item.id} className="border-b dark:border-zinc-700">
                  <td>
                    <label className="-ml-3 grid h-11 w-11 cursor-pointer place-items-center">
                      <input
                        type="checkbox"
                        aria-label={`เลือก ${name}`}
                        checked={selectedIds.includes(item.id!)}
                        onChange={(e) =>
                          handleCheckboxChange(item.id!, e.target.checked)
                        }
                        className="h-5 w-5 accent-primary"
                      />
                    </label>
                  </td>
                  <td className="py-3 [overflow-wrap:anywhere]">
                    <span className="block font-semibold leading-snug">
                      {item.product?.name}
                    </span>
                    <span className="block text-gray-600 dark:text-gray-400">
                      {formatVariant(item)}
                    </span>
                    <span className="block tabular-nums md:hidden">
                      {formatBaht(item.product?.price ?? 0)}
                    </span>
                  </td>
                  <td
                    className={cn(
                      "text-right tabular-nums",
                      item.quantity === 0 &&
                        "font-semibold text-red-700 dark:text-red-400"
                    )}
                  >
                    {item.quantity === 0 ? "หมด" : item.quantity}
                  </td>
                  <td className="hidden text-right tabular-nums md:table-cell">
                    {formatBaht(item.product?.price ?? 0)}
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/store/manage/product/${storeId}/edit/${item.product?.id}`}
                      aria-label={`แก้ไข ${name}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-end font-medium text-brand underline-offset-4 hover:underline"
                    >
                      แก้ไข
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <ConfirmDeleteDialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title={`ลบ ${selectedIds.length} รายการออกจากคลังใช่ไหม`}
        description="ลูกค้าจะเลือกไซส์หรือสีเหล่านี้ไม่ได้อีก ตัวสินค้ายังอยู่ในร้าน"
        loading={isDeleting}
        onConfirm={handleDeleteSelected}
      />
    </StorePage>
  );
};

export default InventoryByStoreIdPage;
