"use client";
import Avatar from "@/app/component/Avatar";
import ChoiceButtons from "@/app/component/ChoiceButtons";
import {
  CARD,
  DANGER_BUTTON,
  OUTLINE_BUTTON,
} from "@/app/component/styles";
import { reivewInterface } from "@/app/interface/reviewInterface";
import { deleteReviewById } from "@/app/service/review/service";
import { deleteUploadedImage } from "@/lib/firebase/firebase";
import { useToast } from "@/hooks/use-toast";
import { formatThaiDate } from "@/lib/format";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type FilterType = "all" | "withImages" | "withoutImages";

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "ทั้งหมด" },
  { value: "withImages", label: "มีรูปภาพ" },
  { value: "withoutImages", label: "ไม่มีรูปภาพ" },
];

type prop = {
  reviewByProductId: reivewInterface[];
};

export default function ShowComment({ reviewByProductId }: prop) {
  const {data:session} = useSession()
  const router = useRouter()
  const userId = Number(session?.user.id);

  const { toast } = useToast();
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filterType, setFilterType] = useState<FilterType>("all");

  if (reviewByProductId.length === 0) {
    return <></>;
  }

  const handleDeleteReview = async (review: reivewInterface) => {
    setIsDeleting(true);
    try {
      //check if the review have images
      if (review.images && Object.keys(review.images).length > 0) {
        const imageUrls = getImageUrls(review.images);
        for (const imgUrl of imageUrls) {
          await deleteUploadedImage("review", imgUrl);
        }
      }

      await deleteReviewById(review.id);
      setConfirmingId(null);
      router.refresh();
    } catch (error) {
      console.error("Failed to delete review:", error);
      toast({
        variant: "destructive",
        description: "ลบรีวิวไม่สำเร็จ ลองใหม่อีกครั้ง",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getImageUrls = (
    images:
      | {
          image1?: string;
          image2?: string;
          image3?: string;
          image4?: string;
          image5?: string;
        }
      | undefined
  ): string[] => {
    if (!images) return [];
    return Object.values(images).filter(
      (url): url is string => typeof url === "string" && url.length > 0
    );
  };

  const filteredReviews = reviewByProductId.filter((review) => {
    const imageUrls = getImageUrls(review.images);
    switch (filterType) {
      case "withImages":
        return imageUrls.length > 0;
      case "withoutImages":
        return imageUrls.length === 0;
      default:
        return true;
    }
  });

  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h2 className="mb-3 text-xl font-bold">
        รีวิวทั้งหมด {reviewByProductId.length} รีวิว
      </h2>
      <ChoiceButtons
        label="กรองรีวิว"
        options={FILTERS}
        value={filterType}
        onChange={setFilterType}
      />

      {filteredReviews.length === 0 && (
        <p className="py-8 text-center text-gray-600 dark:text-gray-400">
          ไม่มีรีวิวแบบนี้
        </p>
      )}
      <ul className="-mb-4 mt-1 divide-y dark:divide-zinc-700">
        {filteredReviews.map((review) => (
          <li key={review.id} className="flex gap-3 py-4">
            <Avatar src={review.user?.profile} className="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <p className="break-words font-semibold">{review.user?.name}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatThaiDate(review.createdAt)}
              </p>
              <p className="mt-1 break-words text-gray-700 dark:text-gray-300">
                {review.comment}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 empty:hidden">
                {getImageUrls(review.images).map((imageUrl, index) => (
                  <img
                    key={imageUrl}
                    src={imageUrl}
                    alt={`รูปรีวิวที่ ${index + 1}`}
                    className="h-24 w-24 rounded-lg object-cover"
                  />
                ))}
              </div>
              {review.userId === userId &&
                (confirmingId === review.id ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      autoFocus
                      disabled={isDeleting}
                      onClick={() => handleDeleteReview(review)}
                      className={`${DANGER_BUTTON} px-5`}
                    >
                      ยืนยันลบรีวิว
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmingId(null)}
                      className={`${OUTLINE_BUTTON} px-5`}
                    >
                      ไม่ลบ
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingId(review.id)}
                    className="min-h-[44px] pr-2 font-medium text-red-700 underline-offset-4 hover:underline dark:text-red-400"
                  >
                    ลบรีวิวนี้
                  </button>
                ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
