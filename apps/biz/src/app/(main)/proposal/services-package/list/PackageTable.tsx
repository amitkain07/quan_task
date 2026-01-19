import {
  Button,
  Input,
  RowActionMenu,
  ListTable,
} from "@spmfrontend/ui-components";
import { ChevronDown, MoreVertical } from "lucide-react";
import {
  Search,
  Eye,
  PencilLine,
  Check,
  Copy,
  Trash2,
} from "lucide-react";

const columns = [
  "Name",
  "Total Services",
  "Total Price",
  "Created On",
  "Last Updated",
  "Created By",
];

export default function PackageTable({
  data,
  loading,
  pagination,
  handlePageChange,
  onEditPackage,
  onDeletePackage,
  onPreviewPackage,
}: {
  data: any[];
  loading: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  handlePageChange: (data: any) => void;
  onEditPackage: (packageId: any) => void;
  onDeletePackage: (packageId: any) => void;
  onPreviewPackage: (packageId: any) => void;
}) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 text-sm text-gray-500">
        Loading packages...
      </div>
    );
  }

  return (
    <>
      {/* Search + Filter */}
      <div className="w-full flex flex-col md:flex-row gap-3 justify-start md:justify-between pb-4 md:items-center">
        <div className="relative w-full md:w-1/4">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
          />
          <Input
            placeholder="Search proposals"
            className="w-full pl-10 bg-white "
          />
        </div>
        <div className="flex gap-3 items-center w-full md:w-1/2">
          <Button
            variant="secondary"
            className="bg-white h-[40px] border border-[#E5E5E5] flex flex-1 justify-between items-center text-[#868C98]"
          >
            Created At
            <ChevronDown size={16} />
          </Button>
          <Button
            variant="secondary"
            className="bg-white h-[40px] border border-[#E5E5E5] flex flex-1 justify-between items-center text-[#868C98]"
          >
            Last Updated
            <ChevronDown size={16} />
          </Button>
        </div>
      </div>
      <div className="max-w-10/12 overflow-x-auto">
        <div className="w-[600px] md:w-full">
          <ListTable
            columns={columns}
            data={data}
            pagination={pagination}
            onPageChange={handlePageChange}
            checkBox={false}
            renderRow={(item: any) => (
              <tr
                key={item.id}
                className="hover:bg-gray-50 border border-[#E5E5E5]"
              >
                <td className="px-4 py-3 text-md md:text-sm font-medium text-[#0A0A0A]">{item.template_name}</td>

      <ListTable
        columns={columns}
        data={data}
        pagination={pagination}
        onPageChange={handlePageChange}
        checkBox={false}
        renderRow={(item: any) => (
          <tr
            key={item.id}
            className="hover:bg-gray-50 border border-[#E5E5E5]"
          >
            <td className="px-4 py-3 text-md md:text-sm font-medium text-[#0A0A0A]">{item.package}</td>

                <td className="px-4 py-3 text-[#525252] text-sm">{item.total_services}</td>

                <td className="px-4 py-3 text-[#525252] text-sm">
                  ${item.total_price ? item.total_price.toFixed(2) : 0}
                </td>

                <td className="px-4 py-3 text-[#525252] text-sm">
                  {item.created_at && !isNaN(new Date(item.created_at).getTime())
                    ? new Date(item.created_at).toLocaleDateString()
                    : "---"}
                </td>

                <td className="px-4 py-3 text-[#525252] text-sm">
                  {item.last_updated && !isNaN(new Date(item.last_updated).getTime())
                    ? new Date(item.last_updated).toLocaleDateString()
                    : "---"}
                </td>

                <td className="px-4 py-3 text-[#525252] text-sm">{item.created_by}</td>

            <td className="px-4 py-3">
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
                    label: "Mark as Default",
                    onClick: () => console.log("Mark as Default", item.id),
                    icon: <Check size={16} />,
                    visible: true
                  },
                  {
                    label: "Preview",
                    onClick: () => onPreviewPackage(item),
                    icon: <Eye size={16} />,
                    visible: true
                  },
                  {
                    label: "Edit",
                    onClick: () => onEditPackage(item.id),
                    icon: <PencilLine size={16} />,
                    visible: true
                  },
                  {
                    label: "Duplicate",
                    onClick: () => console.log("Duplicate", item.id),
                    icon: <Copy size={16} />,
                    visible: true
                  },
                  {
                    label: "Delete",
                    onClick: () => onDeletePackage(item.id),
                    icon: <Trash2 size={16} />,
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
