import {
    Button,
    Checkbox,
    ListTable,
    RowActionMenu,
} from "@spmfrontend/ui-components";
import { Copy, MoreVertical, PencilLine, Trash2 } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { Deal, DrawerTab } from "../Types";

const columns = [
    "Deals Name",
    "Client",
    "Status",
    "Proposal",
    "Owner",
    "Value",
];

export default function DealsTable({
    data,
    loading,
    pagination,
    handlePageChange,
    onEditDeal,
    onDeleteDeal,
    onDealClick,
}: {
    data: any[];
    loading: boolean;
    pagination: { page: number; limit: number; totalPage: number };
    handlePageChange: (data: any) => void;
    onEditDeal: (deal: Deal) => void;
    onDeleteDeal: (dealId: string) => void;
    onDealClick: (deal: Deal, tab?: DrawerTab) => void;
}) {
    if (loading) {
        return (
            <div className="bg-white rounded-xl p-6 text-sm text-gray-500">
                Loading deals...
            </div>
        );
    }

    return (
        <>
            <div className="sm:max-w-[200px] md:max-w-[400px] lg:max-w-[695px] xl:max-w-full">
                <div className="min-w-[900px] overflow-x-auto">
                    <ListTable
                        columns={columns}
                        data={data}
                        pagination={pagination}
                        onPageChange={handlePageChange}
                        renderRow={(item: any) => (
                            <tr
                                key={item.id}
                                onClick={() => onDealClick(item, "contact")}
                                className="hover:bg-gray-50 border border-[#E5E5E5] text-[#0A0D14]"
                            >
                                <td
                                    className="px-4 py-3 text-center"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Checkbox />
                                </td>
                                <td className="px-4 py-3">
                                    <div className="font-medium text-[#0A0A0A]">
                                        {item.deal_name || "-"}
                                    </div>
                                    <div className="text-xs ">
                                        {item.deal_name?.trim().split(" ").pop()}
                                    </div>
                                </td>

                                <td className="px-4 py-3 font-medium">
                                    {item.company_name || "-"}
                                </td>
                                <td className="px-4 py-3">
                                    <StatusBadge status={item.deal_status} />
                                </td>

                                <td className="px-4 py-3 font-medium">
                                    {item.proposal_count || "-"}
                                </td>


                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <img src="/assets/components/avatar.svg" alt="avatar" className="w-6 h-6" />
                                        {item.deal_owner
                                            ? `${item.deal_owner.first_name} ${item.deal_owner.last_name}`
                                            : "—"}
                                    </div>
                                </td>
                                <td className="px-4 py-3">${item.deal_value || "0"}</td>
                                <td onClick={(e) => e.stopPropagation()}>
                                    <RowActionMenu
                                        trigger={
                                            <Button
                                                variant="ghost"
                                                className="h-8 w-8 mr-2 rounded-md border flex items-center justify-center border-[#525866]"
                                            >
                                                <MoreVertical size={16} className="text-[#525866]" />
                                            </Button>
                                        }
                                        actions={[
                                            {
                                                label: "Edit",
                                                onClick: () => onEditDeal(item),
                                                icon: <PencilLine size={16} />,
                                            },
                                            {
                                                label: "Duplicate",
                                                onClick: () => console.log("Duplicate", item.id),
                                                icon: <Copy size={16} />,
                                            },
                                            {
                                                label: "Delete",
                                                onClick: () => onDeleteDeal(item.id),
                                                icon: <Trash2 size={16} />,
                                                variant: "danger",
                                                separatorBefore: true,
                                            },
                                        ]}
                                    />
                                </td>
                            </tr>
                        )}
                    />
                </div>
            </div>
        </>
    );
}
