import { capitalizeFirstLetter } from "@/lib/utils";

const STATUS_STYLES: any = {
  DRAFT: "bg-gray-100 text-gray-600",
  ACCEPTED: "bg-blue-100 text-blue-600",
  AWAITING_ACCEPTANCE: "bg-[#FFF1ED] text-[#FF784B] border border-[#FFE4DB]",
  COMPLETED: "bg-green-100 text-green-600",
  WON: "bg-green-100 text-green-600",
  LOST: "bg-red-100 text-red-600",
  EXPIRED: "bg-red-100 text-red-600",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`px-3 py-1 rounded-[6px] text-[10px] font-[400] ${
        STATUS_STYLES[status] || "bg-gray-100"
      }`}
    >
      {capitalizeFirstLetter(status.replace(/_/g, " ").toLowerCase())}
    </span>
  );
}
