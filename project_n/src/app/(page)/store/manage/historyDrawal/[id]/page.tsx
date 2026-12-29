import StorePage from "../../StorePage";
import WithdrawalRequestList from "./WithdrawalRequestList";

export default async function HistoryWithdrawalPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const storeId = Number(params.id);

  return (
    <StorePage storeId={storeId} title="ประวัติการเบิก">
      <WithdrawalRequestList storeId={storeId} />
    </StorePage>
  );
}
