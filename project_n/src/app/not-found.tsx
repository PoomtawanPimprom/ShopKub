import Link from "next/link";
import { PRIMARY_BUTTON } from "./component/styles";

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-gray-50 p-4 text-center dark:bg-background">
      <h1 className="text-2xl font-bold sm:text-3xl">ไม่พบหน้านี้</h1>
      <p className="text-gray-600 dark:text-gray-400">
        หน้านี้อาจถูกลบหรือย้ายไปแล้ว ลองเช็กลิงก์อีกครั้ง
      </p>
      <Link href="/" className={`${PRIMARY_BUTTON} mt-4 px-5`}>
        กลับหน้าแรก
      </Link>
    </div>
  );
};

export default NotFound;
