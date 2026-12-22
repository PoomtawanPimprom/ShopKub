import { ReactNode } from "react";
import { WithDrawalRequestInterface } from "@/app/interface/withdrawalRequestInterface";
import { formatWithdrawalDate } from "./formatWithdrawalDate";
import { getWithdrawalStatus } from "./WithdrawalStatusBadge";

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="font-medium">{label}</div>
      <div className="col-span-2">{children}</div>
    </div>
  );
}

export default function WithdrawalDetails({
  request,
}: {
  request: WithDrawalRequestInterface;
}) {
  const bookBank = request.bookBank!;
  return (
    <div className="space-y-4 py-4">
      <DetailRow label="เลขที่บัญชี:">{bookBank.accountNumber}</DetailRow>
      <DetailRow label="ชื่อบัญชี:">{bookBank.accountName}</DetailRow>
      <DetailRow label="ธนาคาร:">{bookBank.bankName}</DetailRow>
      <DetailRow label="จำนวนเงิน:">
        {request.amount.toLocaleString()} บาท
      </DetailRow>
      <DetailRow label="วันที่สร้าง:">
        {formatWithdrawalDate(request.createdAt)}
      </DetailRow>
      <DetailRow label="สถานะ:">
        {getWithdrawalStatus(request.statusId).label}
      </DetailRow>
    </div>
  );
}
