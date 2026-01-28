import { formatUSD } from "@/lib/utils";
import {
  Button,
  RowActionMenu,
  ListTable,
} from "@spmfrontend/ui-components";
import { format } from "date-fns";

import { MoreVertical } from "lucide-react";
import { Eye, PencilLine, Check, Copy, Trash2 } from "lucide-react";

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
  markDefault,
  createDuplicate,
}: {
  data: any[];
  loading: boolean;
  pagination: { page: number; limit: number; totalPage: number };
  handlePageChange: (data: any) => void;
  onEditPackage: (packageId: any) => void;
  onDeletePackage: (packageId: any) => void;
  onPreviewPackage: (packageId: any) => void;
  markDefault: (packageId: any) => void;
  createDuplicate: (packageId: any) => void;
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
      <div className="max-w-10/12 overflow-x-auto">
        <ListTable
          columns={columns}
          data={data}
          pagination={pagination}
          onPageChange={handlePageChange}
          checkBox={false}
          showCheckBox={false}
          renderRow={(item: any) => (
            <tr
              key={item.id}
              className="hover:bg-gray-50 border-b border-[#E5E5E5]"
            >
              <td className="px-4 py-3 text-md md:text-sm font-medium text-[#0A0A0A]">
                {item.package_name}
              </td>

              <td className="px-4 py-3 text-[#525252] text-sm">
                {item.number_of_services}
              </td>

              <td className="px-4 py-3 text-[#525252] text-sm">
                {item.service_total_amount ? formatUSD(item.service_total_amount) : 0}
              </td>

              <td className="px-4 py-3 text-[#525252] text-sm">
                {item.created_at ? format(item.created_at, 'dd MMM yyyy') : "---"}
              </td>

              <td className="px-4 py-3 text-[#525252] text-sm">
                {item.updated_at ? format(item.updated_at, 'dd MMM yyyy') : "---"}
              </td>

              <td className="px-4 py-3 text-[#525252] whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 flex items-center justify-center rounded-full bg-[#C2EFFF] text-[#164564]">
                    {item.created_by_user?.first_name?.charAt(0).toUpperCase()}
                  </div>
                  <div className='text-[13px]'>{item.created_by_user?.first_name}</div>
                </div>
              </td>

              <td className="px-4 py-3 ">
                <RowActionMenu
                
                  trigger={
                    <Button
                      variant="ghost"
                      className="h-8 w-8 rounded-md border flex items-center justify-center border-[#525866]"
                    >
                      <MoreVertical size={16} className="text-[#525866] !font-semibold" />
                    </Button>
                  }
                  
                  actions={[
                    {
                      label: "Mark as Default",
                      onClick: () => markDefault(item.id),
                      icon: <Check size={16} />,
                      visible: true,
                    },
                    {
                      label: "Preview",
                      onClick: () => onPreviewPackage(item),
                      icon: <Eye size={16} />,
                      visible: true,
                    },
                    {
                      label: "Edit",
                      onClick: () => onEditPackage(item.id),
                      icon: <PencilLine size={16} />,
                      visible: true,
                    },
                    {
                      label: "Duplicate",
                      onClick: () => createDuplicate(item.id),
                      icon: <Copy size={16} />,
                      visible: true,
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
      </div>
    </>
  );
}
