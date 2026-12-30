"use client";

import {
  CARD,
  DANGER_BUTTON,
  OUTLINE_BUTTON,
  PAGE_BACKGROUND,
  SIDE_MENU_PAGE,
} from "@/app/component/styles";
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import MenuLeft from '../menuleft';
import { createEmptyUser } from "../emptyUser";
import { deleteAddress, getUserAddress } from "@/app/service/address/service";
import { userAddressInterface } from "@/app/interface/userAddressInterface";
import { useSession } from "next-auth/react";
import { userInterface } from "@/app/interface/userInterface";
import { getUserById } from "@/app/service/profile/service";
import { getErrorMessage } from "@/app/component/formErrors";
import { useToast } from "@/hooks/use-toast";
import { formatAddress } from "@/lib/format";
import { CreateAddressDialog } from "./CreateAddressDialog";
import { EditAddressDialog } from "./EditAddressDialog";

const ADDRESSES_PER_PAGE = 5;

export default function AddressPage() {
    const { data: session } = useSession();
    const userId = useMemo(() => Number(session?.user.id), [session?.user.id]);
    const [addresses, setAddresses] = useState<userAddressInterface[]>([]);
    const [userData, setUserData] = useState<userInterface>(createEmptyUser);

    const [isLoading, setIsLoading] = useState(true);
    const [confirmingId, setConfirmingId] = useState<number | null>(null);
    const { toast } = useToast();

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);

    const fetchAddressData = useCallback(async () => {
        if (!userId) return;
        const userAddress = await getUserAddress(userId);
        setAddresses(userAddress);
        setIsLoading(false);
      }, [userId]);

    const deleteDataAddress = async (id: number) => {
        try {
            await deleteAddress(id);
            setConfirmingId(null);
            // The last address of a page is gone: show the page before it.
            if (currentAddresses.length === 1) prevPage();
            fetchAddressData();
        } catch (error) {
            toast({ variant: "destructive", description: getErrorMessage(error) });
        }
    };
    
    const fetchUserData = useCallback(async () => {
        if (!userId) return;
        const res = await getUserById(userId);
        setUserData(res);
      }, [userId]);

    useEffect(() => {
        fetchAddressData();
        fetchUserData();
    }, [session]);

    // Pagination
    const totalPages = Math.ceil(addresses.length / ADDRESSES_PER_PAGE);
    const firstIndex = (currentPage - 1) * ADDRESSES_PER_PAGE;
    const currentAddresses = addresses.slice(firstIndex, firstIndex + ADDRESSES_PER_PAGE);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    return (
        <section id="profile" className={PAGE_BACKGROUND}>
            <div className={SIDE_MENU_PAGE}>
                <MenuLeft checkCreatedStore={session?.user.storeId} profile={userData} />
                {/* Content right */}
                <div className={`${CARD} animate-appear w-full flex-1 min-w-0 flex flex-col gap-4 p-4 sm:p-6`}>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-2xl font-bold">ที่อยู่ของฉัน</h1>
                        <CreateAddressDialog onAddressCreated={fetchAddressData} userId={Number(session?.user.id)} />
                    </div>

                    {addresses.length === 0 && (
                        <p className="py-8 text-center text-lg text-gray-600 dark:text-gray-400">
                            {isLoading ? "กำลังโหลด..." : "ยังไม่มีที่อยู่ เพิ่มไว้ก่อนจะได้สั่งซื้อเร็วขึ้น"}
                        </p>
                    )}

                    <ul className="divide-y dark:divide-zinc-700">
                        {currentAddresses.map((address) => (
                            <li key={address.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                                <div className="min-w-0">
                                    <p className="break-words font-semibold">
                                        {address.fullName}{" "}
                                        <span className="font-normal">{address.mobile}</span>
                                    </p>
                                    <p className="break-words text-gray-700 dark:text-gray-300">
                                        {formatAddress(address)}
                                    </p>
                                    {address.addressStatusId === 2 && (
                                        <p className="font-medium text-brand">ที่อยู่เริ่มต้น</p>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    {confirmingId === address.id ? (
                                        <>
                                            <button
                                                type="button"
                                                autoFocus
                                                onClick={() => deleteDataAddress(address.id)}
                                                className={`${DANGER_BUTTON} px-5`}
                                            >
                                                ยืนยันลบ
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmingId(null)}
                                                className={`${OUTLINE_BUTTON} px-5`}
                                            >
                                                ไม่ลบ
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <EditAddressDialog address={address} onAddressUpdated={fetchAddressData} />
                                            <button
                                                type="button"
                                                aria-label={`ลบที่อยู่ของ ${address.fullName}`}
                                                onClick={() => setConfirmingId(address.id)}
                                                className={`${OUTLINE_BUTTON} px-5`}
                                            >
                                                ลบ
                                            </button>
                                        </>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between gap-2">
                            <button type="button" onClick={prevPage} disabled={currentPage === 1} className={`${OUTLINE_BUTTON} px-5`}>
                                ก่อนหน้า
                            </button>
                            <span>หน้า {currentPage} จาก {totalPages}</span>
                            <button type="button" onClick={nextPage} disabled={currentPage === totalPages} className={`${OUTLINE_BUTTON} px-5`}>
                                ถัดไป
                            </button>
                        </div>
                    )}

                </div>
            </div>
        </section>
    );
}
