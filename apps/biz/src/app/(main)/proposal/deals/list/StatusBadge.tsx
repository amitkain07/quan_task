import { capitalizeFirstLetter } from "@/lib/utils";

const STATUS_STYLES: any = {
    NEW_LEAD: "bg-[#EBFAFF] border-[#C2EFFF] text-[#1F87AD]",
    PROSPECTING: "bg-[#EBF1FF] border-[#C2D6FF] text-[#253EA7]",
    QUALIFIED: "bg-[#F4F0FF] text-[#5F41B4] border border-[#E9E2FF]",
    PROPOSAL_SENT: "bg-[#FFF6E0] border-[#FFE5B7] text-[#956321]",
    NEGOTIATING: "bg-[#FFF1ED] border-[#FFE4DB] text-[#FF784B]",
    WON: "bg-[#EFFEFA] border-[#C6EDE5] text-[#287F6E]",
    LOST: "bg-[#FEEFF2] border-[#F9D2D9] text-[#95122B]"
};


export default function StatusBadge({ status }: { status: string }) {
    const key = status
        ?.trim().replace(/\s+/g, "_").toUpperCase();

    return (
        <span
            className={`px-3 py-1 border rounded-[6px] text-[10px] font-[400] ${STATUS_STYLES[key] || "bg-gray-100"
                }`}
        >
            {capitalizeFirstLetter(key.replace(/_/g, " ").toLowerCase())}
        </span>
    );
}