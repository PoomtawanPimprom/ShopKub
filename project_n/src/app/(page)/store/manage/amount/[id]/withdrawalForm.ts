import { getFieldErrors } from "@/app/component/formErrors";
import { toast } from "@/hooks/use-toast";

export const createEmptyBankAccount = () => ({
  accountNumber: "",
  accountName: "",
  bankName: "",
  bankId: 0,
});

/** Shows every validation message, or the `error` text of any other failure. */
export function toastWithdrawalError(error: unknown) {
  const fieldErrors = getFieldErrors(error);
  toast({
    variant: "destructive",
    description: fieldErrors
      ? Object.values(fieldErrors)
          .map(({ message }) => message)
          .join(", ")
      : (error as { error?: string }).error,
  });
}
