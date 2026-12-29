import { cn } from "@/lib/utils";

type ShowErrorprop = {
  classname?: string;
  error: string;
};
export default function ShowError({ error, classname }: ShowErrorprop) {
  return (
    <div
      role="alert"
      className={cn("font-medium text-red-700 dark:text-red-400", classname)}
    >
      {error.split(", ").map((item, index) => (
        <p key={index}>{item}</p>
      ))}
    </div>
  );
}
