import StorePage from "../../StorePage";
import WithdrawalCard from "./WithdrawalCard";

export default async function AmountPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const storeId = Number(params.id);

  return (
    <StorePage storeId={storeId} title="เบิกรายได้">
      <WithdrawalCard storeId={storeId} />
    </StorePage>
  );
}
