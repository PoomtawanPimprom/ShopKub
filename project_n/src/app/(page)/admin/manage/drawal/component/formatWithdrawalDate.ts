/** Formats a date as `D/M/YYYY H:mm`, or "-" when there is none. */
export const formatWithdrawalDate = (value?: Date | string) => {
  if (!value) return "-";
  const date = new Date(value);
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${date.getDate()}/${
    date.getMonth() + 1
  }/${date.getFullYear()} ${date.getHours()}:${minutes}`;
};
