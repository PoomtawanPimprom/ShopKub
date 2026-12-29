import { useState } from "react";
import Modal from "@/app/component/modal";
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from "@/app/component/styles";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { formatAddress } from "@/lib/format";
import { CreateAddressDialog } from "../../profile/address/CreateAddressDialog";
import { EditAddressDialog } from "../../profile/address/EditAddressDialog";
import { UpdateAddressAction } from "./action";

type Modalprop = {
  userId: number;
  open: boolean;
  addresses: userAddressInterface[];
  defaultAddress?: userAddressInterface;
  onClose: () => void;
  onAddressesChanged: () => void;
};

export default function SelectAddressModal({
  open,
  userId,
  addresses,
  defaultAddress,
  onClose,
  onAddressesChanged,
}: Modalprop) {
  const [selectedId, setSelectedId] = useState(defaultAddress?.id);

  return (
    <Modal open={open} onClose={onClose}>
      <form action={UpdateAddressAction} className="w-[28rem] max-w-full">
        <h2 className="pr-10 text-xl font-bold">ที่อยู่ของฉัน</h2>
        <div className="mt-3 grid gap-2">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="flex items-center gap-2 rounded-lg border p-3 has-[:checked]:border-primary dark:border-zinc-600 dark:has-[:checked]:border-brand"
            >
              <label className="flex flex-1 min-w-0 items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="address"
                  value={address.id}
                  checked={selectedId === address.id}
                  onChange={() => setSelectedId(address.id)}
                  className="mt-0.5 w-5 h-5 shrink-0 accent-primary"
                />
                <span className="min-w-0 break-words">
                  <span className="block font-semibold">{address.fullName}</span>
                  <span className="block">{formatAddress(address)}</span>
                  <span className="block">{address.mobile}</span>
                </span>
              </label>
              <EditAddressDialog
                address={address}
                onAddressUpdated={onAddressesChanged}
              />
            </div>
          ))}
        </div>
        <div className="mt-3">
          <CreateAddressDialog
            onAddressCreated={onAddressesChanged}
            userId={userId}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={OUTLINE_BUTTON}>
            ปิด
          </button>
          <button
            onClick={onClose}
            disabled={!selectedId}
            className={PRIMARY_BUTTON}
          >
            ใช้ที่อยู่นี้
          </button>
        </div>
      </form>
    </Modal>
  );
}
