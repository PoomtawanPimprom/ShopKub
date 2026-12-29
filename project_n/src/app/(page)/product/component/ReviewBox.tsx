import Avatar from "@/app/component/Avatar";
import { CARD } from "@/app/component/styles";
import { reivewInterface } from "@/app/interface/reviewInterface";
import Image from "next/image";

type prop = {
  reviews: reivewInterface[];
};

export default function ReviewBox({ reviews }: prop) {
  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h2 className="text-xl font-bold">
        รีวิวสินค้า{reviews.length > 0 && ` ${reviews.length} รีวิว`}
      </h2>
      {reviews.length === 0 ? (
        <p className="mt-2 text-gray-600 dark:text-gray-400">ยังไม่มีรีวิว</p>
      ) : (
        <ul className="mt-1 -mb-4 divide-y dark:divide-zinc-700">
          {reviews.map((review) => (
            <li key={review.id} className="flex gap-3 py-4">
              <Avatar src={review.user?.profile} className="w-11 h-11" />
              <div className="min-w-0">
                <p className="font-semibold">{review.user?.name}</p>
                <p className="mt-0.5 break-words text-gray-700 dark:text-gray-300">
                  {review.comment}
                </p>
                {review.images && (
                  <div className="flex flex-wrap gap-2 mt-2 empty:hidden">
                    {Object.values(review.images)
                      .filter(Boolean)
                      .map((image, index) => (
                        <Image
                          key={image}
                          src={image}
                          alt={`รูปรีวิวที่ ${index + 1}`}
                          className="w-24 h-24 rounded-lg object-cover"
                          width={96}
                          height={96}
                        />
                      ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
