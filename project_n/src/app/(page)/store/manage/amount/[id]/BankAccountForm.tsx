"use client";
import Input from "@/app/component/Input";
import { FIELD_LABEL, TEXT_INPUT } from "@/app/component/styles";
import bankList from "@/json/bankList";

interface BankAccountFormProps {
  formData: {
    accountNumber: string;
    accountName: string;
    bankName: string;
  };
  onChange: (name: string, value: string | number) => void;
}

export default function BankAccountForm({
  formData,
  onChange,
}: BankAccountFormProps) {
  const handleBankChange = (bankName: string) => {
    onChange("bankName", bankName);
    onChange("bankId", bankList.find((b) => b.engName === bankName)?.id ?? 0);
  };

  return (
    <div className="grid gap-4">
      <div>
        <label htmlFor="bankName" className={FIELD_LABEL}>
          ธนาคาร
        </label>
        <select
          id="bankName"
          value={formData.bankName}
          onChange={(e) => handleBankChange(e.target.value)}
          className={`${TEXT_INPUT} w-full`}
        >
          <option value="">เลือกธนาคาร</option>
          {bankList.map((bank) => (
            <option key={bank.id} value={bank.engName}>
              {bank.thName} ({bank.engName})
            </option>
          ))}
        </select>
      </div>
      <Input
        label="เลขบัญชี"
        name="accountNumber"
        type="text"
        inputMode="numeric"
        hint="กรอกเฉพาะตัวเลข"
        value={formData.accountNumber}
        onChange={(e) => onChange("accountNumber", e.target.value)}
      />
      <Input
        label="ชื่อเจ้าของบัญชี"
        name="accountName"
        type="text"
        hint="ชื่อและนามสกุล ตามสมุดบัญชี"
        value={formData.accountName}
        onChange={(e) => onChange("accountName", e.target.value)}
      />
    </div>
  );
}
