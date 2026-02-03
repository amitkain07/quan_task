import { Button, Checkbox, RowActionMenu, ListTable } from "@spmfrontend/ui-components";
import StatusBadge from "./StatusBadge";
import { MoreVertical, ScanEye } from "lucide-react";
import { Eye, PencilLine, Plus, Copy, CircleX, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { formatUSD } from "@/lib/utils";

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
  onReviewProposal,
  onEditProposal,
  copyProposal,
  markLostProposal,
  onDeleteProposal,
  handlePreviewProposal,
  handleSelectAll,
  allRowSelected,
  handleSelectRow,
  selectedProposals
}: {
  data: any[];
  loading: boolean;
  pagination: { page: number; limit: number, totalPage: number };
  handlePageChange: (data: any) => void;
  onReviewProposal: (proposalId: string) => void;
  copyProposal: (proposalId: string) => void;
  markLostProposal: (proposalId: string) => void;
  onEditProposal: (proposalId: string) => void;
  onDeleteProposal: (proposalId: string) => void;
  handlePreviewProposal: any;
  handleSelectAll?: (checked: boolean) => void;
  allRowSelected?: boolean;
  handleSelectRow: (checked: boolean, proposalId: string) => void;
  selectedProposals?: any[];
}) {

  return (
    <>
      <ListTable
        columns={columns}
        data={data}
        pagination={pagination}
        onPageChange={handlePageChange}
        loading={loading}
        handleSelectAll={handleSelectAll}
        allRowSelected={allRowSelected}
        selectedProposals={selectedProposals}
        renderRow={(item: any) => (
          <tr key={item.id} className="hover:bg-gray-50 border border-[#E5E5E5]">
            <td className={`px-4 py-3 ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              <Checkbox checked={selectedProposals?.includes(item.id)} onCheckedChange={(checked: any) => handleSelectRow(checked, item.id)} />
            </td>

            <td className={`px-4 py-3 font-medium ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              {item.client?.client_name}
            </td>

            <td className={`px-4 py-3 ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              <div className="font-medium">{item.proposal_name}</div>
              <div className="text-xs text-gray-400">
                {item.id.slice(0, 8)}
              </div>
            </td>

            <td className={`px-4 py-3 ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              <StatusBadge status={item.status} />
            </td>

            <td className={`px-4 py-3 text-center ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              {item.created_at ? format(item.created_at, 'dd MMM yyyy') : '-'}
            </td>

            <td className={`px-4 py-3 text-center ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              {item.contract_start_date ? format(item.contract_start_date, 'dd MMM yyyy') : '-'}
            </td>

            <td className={`px-4 py-3 text-right font-medium ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
              {item.service_total_amount ? formatUSD(item.service_total_amount) : 0}
            </td>

            <td className={`px-4 py-3 text-center ${selectedProposals?.includes(item.id) ? 'bg-[#EDF3FF]' : ''}`}>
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
                    label: "Review",
                    onClick: () => onReviewProposal(item.id),
                    icon: <ScanEye size={16} />,
                    visible: true,
                  },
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
                    onClick: () => copyProposal(item.id),
                    icon: <Copy size={16} />,
                    visible: true,
                  },
                  {
                    label: "Mark as Lost",
                    onClick: () => markLostProposal(item.id),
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
