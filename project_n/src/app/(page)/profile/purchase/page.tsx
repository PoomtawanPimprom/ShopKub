"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { getUserById } from "@/app/service/profile/service";
import { userInterface } from "@/app/interface/userInterface";

import MenuLeft from "../menuleft";
import { createEmptyUser } from "../emptyUser";
import Complete from "./components/complete";
import Cancelled from "./components/cancelled";
import WaitforShip from "./components/waitforShip";

export default function MyPurchase() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState("WAIT_FOR_SHIP");
  const [userData, setUserData] = useState<userInterface>(createEmptyUser);

  const tabs = [
    { id: "WAIT_FOR_SHIP", label: "รอทางร้านจัดส่ง" },
    { id: "COMPLETE", label: "สินค้าได้จัดส่งแล้ว" },
    { id: "CANCELLED", label: "รายการที่ถูกยกเลิก" },
  ];

  const fetchUserData = async () => {
    const res = await getUserById(Number(session?.user.id));
    setUserData(res);
  };
  const renderContent = () => {
    switch (activeTab) {
      case "WAIT_FOR_SHIP":
        return <WaitforShip />;
      case "COMPLETE":
        return <Complete />;
      case "CANCELLED":
        return <Cancelled />;
      default:
        return <p>Unknown tab selected.</p>;
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [session]);

  return (
    <section id="profile">
      <div className="container    mx-auto flex flex-col lg:flex-row py-6 gap-4 px-4 sm:px-6 lg:px-8">
        <MenuLeft
          checkCreatedStore={session?.user.storeId}
          profile={userData}
        />

        <div className="flex flex-col lg:w-3/4 gap-4 bg-white dark:bg-zinc-800  border rounded-lg shadow-md p-4 sm:p-6 sm:shadow-none sm:border-black">
          <div className="flex border-b">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  className={`py-2 px-4 text-sm font-medium dark:text-white
          ${
            isActive
              ? "border-b-2 border-gray-500 text-gray-500"
              : "text-gray-500"
          } 
          `}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="">{renderContent()}</div>
        </div>
      </div>
    </section>
  );
}
