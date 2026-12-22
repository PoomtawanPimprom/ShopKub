export default function AddInventoryRowButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="p-2 bg-gray-300 dark:bg-zinc-600 dark:hover:bg-zinc-700 text-accent-foreground rounded-lg"
    >
      เพิ่มตัวเลือก
    </button>
  );
}
