const REJECTED_STATUS = {
  label: "ปฏิเสธ",
  className: "bg-red-100 text-red-800",
};

const STATUS_BY_ID: Record<number, { label: string; className: string }> = {
  1: { label: "รออนุมัติ", className: "bg-yellow-100 text-yellow-800" },
  2: { label: "อนุมัติแล้ว", className: "bg-green-100 text-green-800" },
};

export const getWithdrawalStatus = (statusId: number) =>
  STATUS_BY_ID[statusId] ?? REJECTED_STATUS;

export default function WithdrawalStatusBadge({
  statusId,
}: {
  statusId: number;
}) {
  const { label, className } = getWithdrawalStatus(statusId);
  return (
    <span
      className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${className}`}
    >
      {label}
    </span>
  );
}
