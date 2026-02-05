"use client";

import { useState } from "react";
import Image from "next/image";
import ListTableView from "../../common/CommonTable/ListTableView";
import { Project } from "../../common/kanban/board/Types";
import { Button, RowActionMenu } from "@spmfrontend/ui-components";
import { MoreVertical, PencilLine, Copy, Check, Trash2 } from "lucide-react";

const columns = [
  "Project Name",
  "Start Date",
  "End Date",
  "Client",
  "Status",
  "Owner",
  "Linked Proposal",
  "Action",
];

export default function TableView({ projects }: { projects: Project[] }) {
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
  });

  const [sort, setSort] = useState<{
    column: string | null;
    direction: "asc" | "desc";
  }>({
    column: null,
    direction: "asc",
  });

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const showLoading = false;
  const totalPages = 1;

  const handlePageChange = (data: any) => {
    console.log("Page change:", data);
    setPagination((prev) => ({
      ...prev,
      page: data?.page || 1,
    }));
  };

  return (
    <>
      <ListTableView
        columns={columns}
        data={projects}
        pagination={{
          ...pagination,
          totalPage: totalPages,
        }}
        checkbox={false}
        onPageChange={handlePageChange}
        sortDirection={sort.direction}
        onSortChange={(column, direction) => {
          console.log("Sort requested:", { column, direction });
          setSort({ column, direction }); 
        }}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        loading={showLoading}
        renderRow={(item: Project) => (
          <tr
            key={item.id}
            className="hover:bg-gray-50 border-b border-[#E5E5E5]"
          >
            <td className="py-3 px-4 text-sm font-medium text-[#0A0A0A]">
              <p className="max-w-[160px] truncate">{item.title}</p>
            </td>

            <td className="py-3 px-4 text-sm font-medium text-[#0A0D14]">
              {new Date(item.startDate).toLocaleDateString()}
            </td>

            <td className="py-3 px-4 text-sm font-medium text-[#0A0D14]">
              {new Date(item.endDate).toLocaleDateString()}
            </td>

            <td className="py-3 px-4 text-sm font-medium text-[#0A0D14]">
              <div className="flex items-center gap-2">
                <Image
                  src="/assets/components/avatar.svg"
                  alt={item.client.name}
                  width={24}
                  height={24}
                  className="rounded-full"
                />
                <p className="truncate max-w-[120px]">{item.client.name}</p>
              </div>
            </td>

            <td className="py-3 px-4">
              <span
                className={`px-2 py-1 rounded-md text-xs border font-medium ${
                  item.status === "NotStarted"
                    ? "bg-gray-100 text-gray-700  border-gray-200"
                    : item.status === "InProgress"
                    ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                    : item.status === "OnHold"
                    ? "bg-blue-100 text-blue-700 border-blue-200"
                    : "bg-green-100 text-green-700 border-green-200"
                }`}
              >
                {item.status}
              </span>
            </td>

            <td className="py-3 px-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center text-xs font-semibold">
                  {item.owner.name.charAt(0)}
                </span>
                <p className="text-sm font-medium text-[#0A0D14]">
                  {item.owner.name}
                </p>
              </div>
            </td>

            <td className="py-3 px-4 ">
              <div className="flex items-center gap-2">
                <Image
                  src="/assets/components/file-text-line.svg"
                  alt={item.client.name}
                  width={24}
                  height={24}
                  className="rounded-full"
                />
                <p className="text-sm font-medium text-[#0A0D14] truncate max-w-[100px]">
                  {item.proposal}
                </p>
              </div>
            </td>

            <td className="py-2  pl-4">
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
                    label: "Edit",
                    icon: <PencilLine size={16} />,
                    onClick: () => console.log("Edit", item.id),
                    visible: true,
                  },
                  {
                    label: "Duplicate",
                    icon: <Copy size={16} />,
                    onClick: () => console.log("Duplicate", item.id),
                    visible: true,
                  },
                  {
                    label: "Mark As Ended",
                    icon: <Check size={16} />,
                    onClick: () => console.log("Mark As Ended", item.id),
                    visible: true,
                  },
                  {
                    label: "Delete",
                    icon: <Trash2 size={16} />,
                    onClick: () => console.log("Delete", item.id),
                    visible: true,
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
