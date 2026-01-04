import { proposalStatuses } from "./page";

const TABS = [
    {label: "All", value: "All", lineBreak: true},
    {label: "Draft", value: "DRAFT", lineBreak: false},
    {label: "Awaiting Acceptance", value: "AWAITING_ACCEPTANCE", lineBreak: false},
    {label: "Accepted", value: "ACCEPTED", lineBreak: false},
    {label: "Won", value: "WON", lineBreak: false},
    {label: "Lost", value: "LOST", lineBreak: true},
    {label: "Work Started", value: "WORK_STARTED", lineBreak: false},
    {label: "Ending Soon", value: "ENDING_SOON", lineBreak: true},
    {label: "Expired", value: "EXPIRED", lineBreak: false},
];

export default function ProposalTabs({
  status,
  onChange,
  statusCounts = 0
}: {
  status: proposalStatuses;
  onChange: (v: proposalStatuses) => void;
  statusCounts: any;
}) {
  return (
    <div className="flex gap-6 text-sm">
      {TABS.map((tab: any) => (
        <div key={tab.value} className="flex gap-6">
            <button
                onClick={() => onChange(tab.value as proposalStatuses)}
                className="pb-3 relative"
            >
            <div className="flex gap-2">
                    <span className="text-sm">
                        {tab.label}
                    </span>
                <div className="rounded-lg bg-[#F0F2F4] w-5 h-5 text-xs flex items-center justify-center">
                    {statusCounts[tab.value] ?? 0}
                </div>
            </div>
            {status === tab.value && (
                <span className="absolute left-0 -bottom-[1px] h-[2px] w-full bg-[#375DFB]" />
            )}
            </button>
            {tab.lineBreak && <div className="w-[1px] h-5 bg-[#CDD0D5] mx-2"></div>}
        </div>
      ))}
    </div>
  );
}
