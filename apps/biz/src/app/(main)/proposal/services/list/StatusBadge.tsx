import { capitalizeFirstLetter } from "@/lib/utils";

const STATUS_STYLES: any = {
    ACTIVE: "bg-green-100 text-green-600",
    INACTIVE: "bg-red-100 text-red-600",
};

export default function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`px-3 py-1 rounded-[6px] text-[10px] font-[400] ${STATUS_STYLES[status] || "bg-gray-100"
                }`}
        >
            {capitalizeFirstLetter(status?.replace(/_/g, " ").toLowerCase())}
        </span>
    );
}
