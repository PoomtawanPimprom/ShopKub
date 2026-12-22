import bankList from "@/json/bankList";

/** Logo of the bank whose English name is `bankName`. */
export default function BankLogo({ bankName }: { bankName?: string }) {
  const bank = bankList.find((item) => item.engName === bankName);
  return <img className="block w-10 h-10 rounded-md" src={bank?.logo} />;
}
