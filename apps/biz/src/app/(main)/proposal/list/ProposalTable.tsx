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
  onDeleteProposal
}: {
  data: any[];
  loading: boolean;
  pagination: { page: number; limit: number, totalPage: number };
  handlePageChange: (data: any) => void;
  onEditProposal: (proposalId: string) => void;
  onDeleteProposal: (proposalId: string) => void;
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

      {/* Table */}
      {/* <table className="w-full text-sm">
        <thead className="bg-white border-b text-[#525866]">
          <tr>
            <th className="px-4 py-3 text-left">Client</th>
            <th className="px-4 py-3 text-left">Proposal Name</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Date Created</th>
            <th className="px-4 py-3">Contract Start</th>
            <th className="px-4 py-3 text-right">Amount</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>

        <tbody>
          {data.map(item => (
            <tr key={item.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">
                {item.client?.client_name}
              </td>
              <td className="px-4 py-3">
                <div className="font-medium">{item.proposal_name}</div>
                <div className="text-xs text-gray-400">
                  {item.id.slice(0, 8)}
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <StatusBadge status={item.status} />
              </td>
              <td className="px-4 py-3 text-center">
                {new Date(item.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-center">
                {new Date(item.contract_start_date).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                ${item.service_total_amount.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-center">
                <button className="h-8 w-8 rounded-md border flex items-center justify-center">
                  <MoreVertical size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table> */}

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

            <td className="px-4 py-3 text-center">
              <StatusBadge status={item.status} />
            </td>

            <td className="px-4 py-3 text-center">
              {new Date(item.created_at).toLocaleDateString()}
            </td>

            <td className="px-4 py-3 text-center">
              {new Date(item.contract_start_date).toLocaleDateString()}
            </td>

            <td className="px-4 py-3 text-right font-medium">
              ${item.service_total_amount.toFixed(2)}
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
                    onClick: () => console.log("Preview", item.id),
                    icon: <Eye size={16} />,
                  },
                  {
                    label: "Edit",
                    onClick: () => onEditProposal(item.id),
                    icon: <PencilLine size={16} />,
                  },
                  {
                    label: "Add to Deal",
                    onClick: () => console.log("Add to Deal", item.id),
                    icon: <Plus size={16} />,
                  },
                  {
                    label: "Duplicate",
                    onClick: () => console.log("Duplicate", item.id),
                    icon: <Copy size={16} />,
                  },
                  {
                    label: "Mark as Lost",
                    onClick: () => console.log("Mark as Lost", item.id),
                    icon: <CircleX size={16} />,
                  },
                  {
                    label: "Delete",
                    onClick: () => onDeleteProposal(item.id),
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
    </>
  );
}
