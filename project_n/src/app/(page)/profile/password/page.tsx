"use client";
import Input from "@/app/component/Input";
import { CARD, PAGE_BACKGROUND, PRIMARY_BUTTON, SIDE_MENU_PAGE } from "@/app/component/styles";
import { useEffect, useState } from "react";
import MenuLeft from "../menuleft";
import { createEmptyUser } from "../emptyUser";
import { userInterface } from "@/app/interface/userInterface";
import { getUserById } from "@/app/service/profile/service";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { getErrorMessage } from "@/app/component/formErrors";
import { updatePassword } from "@/app/service/password/service";

export default function Password() {
    const { toast } = useToast();
    const { data: session } = useSession();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [userData, setUserData] = useState<userInterface>(createEmptyUser);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast({
                title: "เปลี่ยนรหัสผ่านไม่สำเร็จ",
                description: "รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน",
                variant: "destructive",
            });
            return;
        }

        try {
            await updatePassword(Number(session?.user.id), {
                passwordCurrent: currentPassword,
                passwordNew: newPassword,
            });
        
            toast({
                description: "เปลี่ยนรหัสผ่านแล้ว",
                variant: "success",
            });
        
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            const responseError = (error as { response?: { data?: { error?: string } } })
                ?.response?.data?.error;
            const errorMsg = responseError || getErrorMessage(error) || "เกิดข้อผิดพลาดขณะเปลี่ยนรหัสผ่าน";
        
            toast({
                title: "เปลี่ยนรหัสผ่านไม่สำเร็จ",
                description: errorMsg,
                variant: "destructive",
            });
        }        
    };

    const fetchUserData = async () => {
        const res = await getUserById(Number(session?.user.id));
        setUserData(res);
    }

    useEffect(() => {
        fetchUserData();
    }, [session]);

    return (
        <section id="profile" className={PAGE_BACKGROUND}>
            <div className={SIDE_MENU_PAGE}>
                <MenuLeft checkCreatedStore={session?.user.storeId} profile={userData} />
                <div className={`${CARD} animate-appear w-full flex-1 min-w-0 flex flex-col gap-4 p-4 sm:p-6`}>
                    <h1 className="text-2xl font-bold">เปลี่ยนรหัสผ่าน</h1>
                    <form className="max-w-md space-y-4" onSubmit={handleSubmit}>
                        <Input
                            label="รหัสผ่านปัจจุบัน"
                            name="currentPassword"
                            type="password"
                            autoComplete="current-password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                        <Input
                            label="รหัสผ่านใหม่"
                            name="newPassword"
                            type="password"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <Input
                            label="ยืนยันรหัสผ่านใหม่"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={!currentPassword || !newPassword || !confirmPassword}
                            className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}
                        >
                            เปลี่ยนรหัสผ่าน
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}
