import prisma from "@/lib/prisma/db";
import { notFound } from "next/navigation";
import { PAGE_BACKGROUND } from "@/app/component/styles";
import CreateReview from "./CreateReview";
import { reivewInterface } from "@/app/interface/reviewInterface";
import ShowComment from "./ShowComment";
import { productInterface } from "@/app/interface/productInterface";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const query = await searchParams
  const productId = Number(query.pId) || 0;
  const allReviewsByProductId = (await prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, profile: true } },
    },
  })) as reivewInterface[];

  const product = (await prisma.product.findFirst({
    where:{id :productId},
    include:{ store:true}
  })) as productInterface | null;
  if (!product) notFound();

  return (
    <div className={PAGE_BACKGROUND}>
      <div className="mx-auto grid w-full max-w-3xl animate-appear gap-4 px-4 py-4 sm:gap-6 sm:py-8">
        <CreateReview product={product} />
        <ShowComment reviewByProductId={allReviewsByProductId} />
      </div>
    </div>
  );
}
