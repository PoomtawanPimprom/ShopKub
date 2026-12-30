import { getServerSession } from "next-auth";
import { CARD, PAGE_BACKGROUND, PAGE_WIDTH } from "@/app/component/styles";
import ReportList from "../component/ReportList";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma/db";
import { reportInterface } from "@/app/interface/reportInterface";

export default async function MyReportPage() {
  const session = await getServerSession(authOptions);
  const userId = Number(session?.user.id);
  if (!session) {
    redirect("/login");
  }
  const reportDataByUserID = (await prisma.report.findMany({
    where: { userId: userId },
    include: {
      product: true,
      reportCategory: true,
      reportStatus: true,
    },
    orderBy: { createdAt: "desc" },
  })) as reportInterface[];

  return (
    <div className={PAGE_BACKGROUND}>
      <div className={`${PAGE_WIDTH} animate-appear py-4 sm:py-8`}>
        <div className={`${CARD} p-4 sm:p-6`}>
          <h1 className="text-2xl font-bold sm:text-3xl">การรายงานของฉัน</h1>
          <ReportList reports={reportDataByUserID} />
        </div>
      </div>
    </div>
  );
}
