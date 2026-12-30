"use client";

import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { favoriteInterface } from "@/app/interface/favoriteInterface";
import {
  createFavorite,
  deleteFavoriteByid,
  getFavoriteByProductIdAndUserId,
} from "@/app/service/favorite/service";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface propInterface {
  productId: number;
  userId: number;
}

export default function LikeButtonProductPage(prop: propInterface) {
  const [isFavorite, setIsFavorite] = useState<boolean | null>(null);
  const [favoriteData, setFavoriteData] = useState<favoriteInterface | null>(
    null
  );
  const [hasClicked, setHasClicked] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();

  const fetchData = async () => {
    if (!session) {
      return;
    }
    const dataFavorite = await getFavoriteByProductIdAndUserId(
      prop.productId,
      prop.userId
    );
    setFavoriteData(dataFavorite);
    setIsFavorite(dataFavorite !== null); // อัปเดต isFavorite เมื่อได้ข้อมูล
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOnClick = async () => {
    if (!session) {
      toast({
        variant: "destructive",
        description: "เข้าสู่ระบบก่อน แล้วค่อยกดถูกใจ",
      });
      return;
    }

    if (isFavorite === null) return;

    setHasClicked(true);
    setIsFavorite(!isFavorite);

    if (isFavorite) {
      await deleteFavoriteByid(favoriteData!.id);
      toast({ description: "เอาออกจากสินค้าที่ชอบแล้ว" });
    } else {
      await createFavorite({ userId: prop.userId, productId: prop.productId });
      toast({ description: "เก็บไว้ในสินค้าที่ชอบแล้ว" });
    }

    fetchData();
  };

  return (
    <button
      type="button"
      aria-label="ถูกใจ"
      aria-pressed={!!isFavorite}
      onClick={handleOnClick}
      className={cn(
        "grid place-items-center w-12 h-12 shrink-0 rounded-lg border border-gray-300 hover:border-red-500 dark:border-zinc-600 dark:hover:border-red-400 press",
        isFavorite && "text-red-600 dark:text-red-400"
      )}
    >
      <Heart
        className={cn(
          "w-6 h-6",
          isFavorite && "fill-current",
          isFavorite && hasClicked && "animate-pop"
        )}
      />
    </button>
  );
}
