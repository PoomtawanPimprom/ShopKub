"use client";
import Avatar from "@/app/component/Avatar";
import Input from "@/app/component/Input";
import {
    CARD,
    OUTLINE_BUTTON,
    PAGE_BACKGROUND,
    PRIMARY_BUTTON,
    SIDE_MENU_PAGE,
} from "@/app/component/styles";
import React, { useEffect, useState } from 'react'
import { userInterface } from '@/app/interface/userInterface';
import { useToast } from "@/hooks/use-toast";
import MenuLeft from './menuleft'
import { createEmptyUser } from "./emptyUser";
import { getUserById, updateUserById } from '@/app/service/profile/service';
import { deleteUploadedImage, genarateImageName, uploadImageToFirebase } from "@/lib/firebase/firebase";
import { useSession } from 'next-auth/react';
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { profileSchema } from "@/lib/zod/Schema";
import { useRouter } from 'next/navigation';

function Profile() {
    const { data: session } = useSession();
    const { toast } = useToast();
    const router = useRouter();
    const [user, setUser] = useState<userInterface | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<FieldErrors | null>(null);
    const [userData, setUserData] = useState<userInterface>(createEmptyUser);

    // Automatically upload the image when file is selected
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const imageName = genarateImageName();
            const folder = `profile/${userData.id}/`;

            setIsUploading(true);
            try {
                // Check if there is an original picture in the profile.
                if (userData.profile) {
                    // Remove old image from Firebase
                    await deleteUploadedImage('profile', userData.profile);
                }
                // Upload the file to Firebase
                const { downloadURL } = await uploadImageToFirebase(file, imageName, folder);

                await updateUserById(userData.id, {
                    ...userData,
                    profile: downloadURL, // ใช้ URL ของรูปใหม่
                });

                setUserData((prevData) => ({
                    ...prevData,
                    profile: downloadURL,
                }));

                // Show success toast
                toast({
                    title: "เปลี่ยนรูปโปรไฟล์แล้ว",
                    variant: "success",
                });
                router.refresh();
            } catch (error) {
                console.error("Error uploading the image:", error);
                toast({
                    title: "อัปโหลดรูปไม่สำเร็จ",
                    description: "ลองใหม่อีกครั้ง หรือเลือกรูปอื่น",
                    variant: "destructive",
                });
            } finally {
                setIsUploading(false);
            }
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setUserData((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const fetchUserData = async () => {
        const res = await getUserById(Number(session?.user.id));
        // JSON has no dates: the birthdate arrives as text.
        setUserData({
            ...res,
            birthdate: res.birthdate ? new Date(res.birthdate) : undefined,
        });
        setUser(res)
    }

    useEffect(() => {
        fetchUserData();
    }, [session]);

    const onSubmitUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = {
                name: userData.name,
                password: userData.password,
                email: userData.email,
                mobile: userData.mobile,
                birthdate: userData.birthdate,
            };
            // Validation
            const validationResult = profileSchema.safeParse(data);

            if (!validationResult.success) {
                // Get error messages 
                const fieldErrors = validationResult.error.flatten().fieldErrors;
                setError(
                    Object.fromEntries(
                        Object.entries(fieldErrors).map(([key, messages]) => [
                            key,
                            { message: messages[0] }, // เอาข้อความแรกสุด
                        ])
                    )
                );
                return;
            }

            await updateUserById(userData.id, data);
            fetchUserData();
            setError(null);
            toast({
                title: "บันทึกข้อมูลแล้ว",
                variant: "success",
            });
        } catch (error) {
            const fieldErrors = getFieldErrors(error);
            if (fieldErrors) setError(fieldErrors);
            toast({
                title: "บันทึกข้อมูลไม่สำเร็จ",
                variant: "destructive",
            });
        }
    };

    return (
        <section id="profile" className={PAGE_BACKGROUND}>
            <div className={SIDE_MENU_PAGE}>

                <MenuLeft userdata={user} checkCreatedStore={session?.user.storeId} profile={userData} />

                {/* Content right */}
                <div className="w-full flex-1 min-w-0 flex flex-col gap-6">
                    {/* Form Section */}
                    <form onSubmit={onSubmitUpdate} className={`${CARD} space-y-4 p-4 sm:p-6`}>
                        <h1 className="text-2xl font-bold">จัดการบัญชี</h1>

                        <div className="flex items-center gap-4">
                            <Avatar src={userData.profile} className="h-20 w-20" />
                            <label className={`${OUTLINE_BUTTON} cursor-pointer px-5 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-brand`}>
                                {isUploading ? "กำลังอัปโหลด..." : "เปลี่ยนรูปโปรไฟล์"}
                                <input
                                    type="file"
                                    accept="image/*"
                                    disabled={isUploading}
                                    onChange={handleImageChange}
                                    className="sr-only"
                                />
                            </label>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="ชื่อ"
                                name="name"
                                type="text"
                                autoComplete="name"
                                value={userData.name ?? ""}
                                onChange={handleInputChange}
                                error={error?.name}
                            />
                            <Input
                                label="อีเมล"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={userData.email ?? ""}
                                onChange={handleInputChange}
                                error={error?.email}
                            />
                            <Input
                                label="เบอร์โทรศัพท์"
                                name="mobile"
                                type="tel"
                                autoComplete="tel"
                                value={userData.mobile ?? ""}
                                onChange={handleInputChange}
                                error={error?.mobile}
                            />
                            <Input
                                label="วันเกิด"
                                name="birthdate"
                                type="date"
                                autoComplete="bday"
                                value={userData.birthdate ? new Date(userData.birthdate).toISOString().split("T")[0] : ""}
                                onChange={(e) => {
                                    setUserData((prevData) => ({
                                        ...prevData,
                                        birthdate: e.target.value ? new Date(e.target.value) : undefined,
                                    }));
                                }}
                                error={error?.birthdate}
                            />
                        </div>

                        <button type="submit" className={`${PRIMARY_BUTTON} w-full px-5 sm:w-auto`}>
                            บันทึกข้อมูล
                        </button>
                    </form>
                </div>
            </div>
        </section>

    )
}

export default Profile
