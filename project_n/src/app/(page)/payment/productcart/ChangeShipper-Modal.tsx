"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Modal from "@/app/component/modal";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import { transportInterface } from "@/app/interface/transportInterface";
import { GetAllTransport } from "@/app/service/transport/service";
import { formatBaht } from "@/lib/format";
import { UpdateTransprotAction } from "./action";

type Modalprop = {
  orderDetailId: number;
  currentTransportId: number;
  open: boolean;
  onClose: () => void;
};

export default function ChangeShipperModal(props: Modalprop) {
  const router = useRouter();
  const { data: session } = useSession();
  if (!session) {
    router.push("/login");
    return;
  }

  return <ChangeShipperForm {...props} />;
}

function ChangeShipperForm({
  open,
  onClose,
  orderDetailId,
  currentTransportId,
}: Modalprop) {
  const UpdateTransprotActionBindOrderDetailId = UpdateTransprotAction.bind(
    null,
    {
      orderDetailId: orderDetailId.toString(),
    }
  );
  const [transports, setTransports] = useState<transportInterface[]>([]);

  const fetchdata = async () => {
    const data = await GetAllTransport();
    setTransports(data);
  };
  useEffect(() => {
    fetchdata();
  }, []);

  return (
    <Modal open={open} onClose={onClose}>
      <form
        action={UpdateTransprotActionBindOrderDetailId}
        className="w-96 max-w-full"
      >
        <h2 className="pr-10 text-xl font-bold">เลือกผู้ให้บริการจัดส่ง</h2>
        <div className="mt-3 grid gap-2">
          {transports.map((transport) => (
            <label
              key={transport.id}
              className="flex items-center gap-3 min-h-[52px] rounded-lg border px-3 py-2 cursor-pointer has-[:checked]:border-primary dark:border-zinc-600 dark:has-[:checked]:border-brand"
            >
              <input
                type="radio"
                name="transportId"
                value={transport.id}
                defaultChecked={transport.id === currentTransportId}
                className="w-5 h-5 shrink-0 accent-primary"
              />
              <span className="flex-1 min-w-0 break-words font-semibold">
                {transport.providerName}
              </span>
              <span className="tabular-nums">
                {formatBaht(transport.transportPrice)}
              </span>
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={OUTLINE_BUTTON}>
            ปิด
          </button>
          <button onClick={onClose} className={PRIMARY_BUTTON}>
            ใช้ขนส่งนี้
          </button>
        </div>
      </form>
    </Modal>
  );
}
