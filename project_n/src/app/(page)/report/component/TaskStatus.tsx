type prop = {
  status: string;
};

const DOT_COLORS: Record<string, string> = {
  ส่งแล้ว: "bg-gray-500",
  รับเรื่องแล้ว: "bg-yellow-500",
  เรียบร้อยแล้ว: "bg-green-600",
};

export default function TaskStatus({ status }: prop) {
  const dotColor = DOT_COLORS[status];
  if (!dotColor) return null;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium">
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
      />
      {status}
    </span>
  );
}
