import { IoMdClose } from "react-icons/io";

export default function RemoveImageButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
    >
      <IoMdClose className="w-4 h-4" />
    </button>
  );
}
