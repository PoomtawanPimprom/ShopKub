import { reportInterface } from "@/app/interface/reportInterface";
import { formatThaiDate } from "@/lib/format";
import Link from "next/link";
import TaskStatus from "./TaskStatus";

/** The user's own reports with their full text. */
export default function ReportList({ reports }: { reports: reportInterface[] }) {
  if (reports.length === 0) {
    return (
      <p className="py-12 text-center text-lg text-gray-600 dark:text-gray-400">
        คุณยังไม่เคยรายงานสินค้า
      </p>
    );
  }

  return (
    <ul className="mt-2 divide-y dark:divide-zinc-700">
      {reports.map((report) => (
        <li
          key={report.id}
          className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div className="min-w-0">
            <Link
              href={`/product/${report.productId}`}
              className="-my-2.5 inline-block break-words py-2.5 text-lg font-semibold underline-offset-4 hover:underline"
            >
              {report.product?.name}
            </Link>
            <p className="break-words font-medium">
              {report.reportCategory?.name}
            </p>
            <p className="break-words text-gray-700 dark:text-gray-300">
              {report.comment}
            </p>
          </div>
          <div className="sm:text-right">
            <TaskStatus status={report.reportStatus?.name ?? ""} />
            <p className="text-gray-600 dark:text-gray-400">
              {formatThaiDate(report.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
