import { Button, Checkbox, Input, RowActionMenu, ListTable } from "@spmfrontend/ui-components";
import StatusBadge from "./StatusBadge";
import { MoreVertical } from "lucide-react";
import { Search, ListFilter, Eye, PencilLine, Plus, Copy, CircleX, Trash2 } from "lucide-react";

const columns = [
  "Client",
  "Proposal Name",
  "Status",
  "Date Created",
  "Contract Start",
  "Amount",
];

export default function ProposalTable({
  data,
  loading,
  pagination,
  handlePageChange,
  onEditProposal,
  onDeleteProposal,
  handlePreviewProposal
}: {
  data: any[];
  loading: boolean;
  pagination: { page: number; limit: number, totalPage: number };
  handlePageChange: (data: any) => void;
  onEditProposal: (proposalId: string) => void;
  onDeleteProposal: (proposalId: string) => void;
  handlePreviewProposal: any;
}) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 text-sm text-gray-500">
        Loading proposals...
      </div>
    );
  }

  return (
    <>
      {/* Search + Filter */}
      <div className="flex gap-3 pb-4 items-center">
        <div className="relative w-[320px]">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
          />
          <Input
            placeholder="Search proposals"
            className="w-full pl-10 bg-white"
          />
        </div>
        <Button variant="secondary" className="bg-white h-[40px] border border-[#E5E5E5]">
          <ListFilter size={16} />
          Filter
        </Button>
      </div>

      <ListTable
        columns={columns}
        data={data}
        pagination={pagination}
        onPageChange={handlePageChange}
        renderRow={(item: any) => (
          <tr key={item.id} className="hover:bg-gray-50 border border-[#E5E5E5]">
            <td className="px-4 py-3">
              <Checkbox />
            </td>

            <td className="px-4 py-3 font-medium">
              {item.client?.client_name}
            </td>

            <td className="px-4 py-3">
              <div className="font-medium">{item.proposal_name}</div>
              <div className="text-xs text-gray-400">
                {item.id.slice(0, 8)}
              </div>
            </td>

            <td className="px-4 py-3">
              <StatusBadge status={item.status} />
            </td>

            <td className="px-4 py-3 text-center">
              {new Date(item.created_at).toLocaleDateString()}
            </td>

            <td className="px-4 py-3 text-center">
              {new Date(item.contract_start_date).toLocaleDateString()}
            </td>

            <td className="px-4 py-3 text-right font-medium">
              ${item.service_total_amount ? item.service_total_amount.toFixed(2) : 0}
            </td>

            <td className="px-4 py-3 text-center">
              <RowActionMenu
                trigger={
                  <Button
                    variant="ghost"
                    className="h-8 w-8 rounded-md border flex items-center justify-center border-[#525866]"
                  >
                    <MoreVertical size={16} className="text-[#525866]" />
                  </Button>
                }
                actions={[
                  {
                    label: "Preview",
                    onClick: () => handlePreviewProposal(item),
                    icon: <Eye size={16} />,
                    visible: true,
                  },
                  {
                    label: "Edit",
                    onClick: () => onEditProposal(item.id),
                    icon: <PencilLine size={16} />,
                    visible: item.status?.toLowerCase() === "draft",
                  },
                  {
                    label: "Add to Deal",
                    onClick: () => console.log("Add to Deal", item.id),
                    icon: <Plus size={16} />,
                    visible: true,
                  },
                  {
                    label: "Duplicate",
                    onClick: () => console.log("Duplicate", item.id),
                    icon: <Copy size={16} />,
                    visible: true,
                  },
                  {
                    label: "Mark as Lost",
                    onClick: () => console.log("Mark as Lost", item.id),
                    icon: <CircleX size={16} />,
                    visible: true,
                  },
                  {
                    label: "Delete",
                    onClick: () => onDeleteProposal(item.id),
                    icon: <Trash2 size={16} />,
                    variant: "danger",
                    separatorBefore: true,
                    visible: true,
                  },
                ]}
              />
            </td>
          </tr>
        )}
      />
    </>
  );
}
