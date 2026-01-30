import { Label } from "@spmfrontend/ui-components";
import { format } from "date-fns";
import StatusBadge from "../list/StatusBadge";

export const DetailsStep = ({ proposalDetails }: { proposalDetails: any }) => {
    const keys = [
        {
            id: 1,
            label: "Client",
            value: proposalDetails?.client?.client_name ? proposalDetails.client.client_name : "-",
        },
        {
            id: 2,
            label: "Start",
            value: proposalDetails?.contract_start_type == "ON_SPECIFIC_DATE" ? proposalDetails?.contract_start_date ? format(proposalDetails?.contract_start_date, 'EEE, dd MMM yyyy') : '--' : 'acceptance'
        },
        {
            id: 3,
            label: "Status",
            value: <StatusBadge status={proposalDetails?.status ? proposalDetails.status : "-"} />,
        },
        {
            id: 4,
            label: "Contract lenght",
            value: proposalDetails?.contract_length ? proposalDetails.contract_length : "-",
        },
        {
            id: 5,
            label: "Minimum value",
            value: "$" + (proposalDetails?.service_total_amount ? proposalDetails.service_total_amount : "0"),
        },
        {
            id: 6,
            label: "Created",
            value: proposalDetails?.created_at ? format(new Date(proposalDetails.created_at), "EEE, dd MMM yyy") : "-",
        },
        {
            id: 7,
            label: "Last Updated",
            value: proposalDetails?.updated_at ? format(new Date(proposalDetails.updated_at), "EEE, dd MMM yyy") : "-",
        },
    ];
    return (
        <div>
            <div>
                <h1 className="text-[16px] font-semibold border-b border-[#EBEEF4] pb-4 mb-2">Proposal Details</h1>
                <div className="flex flex-col gap-4 pt-2">
                    <div>
                        {keys.map((key: any) => (
                            <div key={key.id} className="grid grid-cols-[160px_1fr] gap-y-4 pb-4">
                                <Label className="text-[14px] text-[#525866]">{key.label}</Label>
                                <span className="text-[14px] font-medium">{key.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};