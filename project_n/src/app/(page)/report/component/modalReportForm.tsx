"use client";
import Input from "@/app/component/Input";
import Modal from "@/app/component/modal";
import {
  FIELD_ERROR,
  FIELD_LABEL,
  OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  TEXT_INPUT,
} from "@/app/component/styles";
import { reportCategoryInterface } from "@/app/interface/reportCategoryInterface";
import { createReport } from "@/app/service/report/service";
import { getAllReportCategories } from "@/app/service/reportCategory/service";
import { useToast } from "@/hooks/use-toast";
import { FieldErrors, getFieldErrors } from "@/app/component/formErrors";
import { ReportSchema, validateWithZod } from "@/lib/zod/Schema";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface prop {
  productId: number;
  open: boolean;
  onClose: () => void;
}

const ModalReportForm = ({ productId, open, onClose }: prop) => {
  const {toast} =useToast()
  const { data: session } = useSession();
  const [reportCate, setReportCate] = useState<reportCategoryInterface[]>([]);

  const [comment, setComment] = useState("");
  const [selectCate, setSelectCate] = useState("");

  const [error, setError] = useState<FieldErrors | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setLoading(true);
      validateWithZod(ReportSchema, { comment, selectCate });
      if(!session?.user){
        toast({
          variant:"destructive",
          description:"เข้าสู่ระบบก่อน แล้วค่อยรายงานสินค้า"
        })
        return
      }

      const data = {
        comment,
        userId: Number(session.user.id),
        productId: productId,
        reportCategoryId: Number(selectCate),
        reportStatusId: 1,
      };
      await createReport(data);
      toast({
        variant:"success",
        description: "ส่งรายงานแล้ว",
      });
      setError(null)
      onClose()
    } catch (error) {
      console.error("Error creating report:", error);
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors) setError(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    const data = await getAllReportCategories();
    setReportCate(data);
  };

  useEffect(() => {
    fetchData();
  }, []);
  return (
    <Modal open={open} onClose={onClose}>
      <form className="w-96 max-w-full space-y-4" onSubmit={handleSubmit}>
        <h2 className="pr-10 text-xl font-bold">รายงานสินค้า</h2>
        <div>
          <label htmlFor="reportCategory" className={FIELD_LABEL}>
            หัวข้อ
          </label>
          <select
            id="reportCategory"
            className={`${TEXT_INPUT} w-full`}
            value={selectCate}
            onChange={(e) => setSelectCate(e.target.value)}
          >
            <option value="">เลือกหัวข้อ</option>
            {reportCate.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {error?.selectCate && (
            <p className={FIELD_ERROR}>{error.selectCate.message}</p>
          )}
        </div>
        <Input
          label="รายละเอียด"
          name="comment"
          onChange={(e) => setComment(e.target.value)}
          value={comment}
          type="textarea"
          error={error?.comment}
        />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={OUTLINE_BUTTON}>
            ปิด
          </button>
          <button disabled={loading} className={PRIMARY_BUTTON}>
            {loading ? "กำลังส่ง..." : "ส่งรายงาน"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ModalReportForm;
