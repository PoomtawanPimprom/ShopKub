import bankList from "@/json/bankList";

/** Logo of the bank whose English name is `bankName`. */
export default function BankLogo({ bankName }: { bankName?: string }) {
  const bank = bankList.find((item) => item.engName === bankName);
  if (!bank) return null;
  return (
    <img
      src={bank.logo}
      alt={bank.thName}
      className="block h-10 w-10 shrink-0 rounded-md"
    />
  );
}
