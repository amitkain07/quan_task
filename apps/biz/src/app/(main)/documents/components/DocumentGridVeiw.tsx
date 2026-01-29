"use client";

import {
  Button,
  DataTablePagination,
  RowActionMenu,
} from "@spmfrontend/ui-components";
import { Eye, MoreVertical, PencilLine, Trash2 } from "lucide-react";
import Image from "next/image";

export default function DocumentsGridView({
  data,
  pagination,
  onPageChange,
  setOpen,
}: {
  data: any[];
  pagination: { page: number; limit: number; totalPage: number };
  onPageChange: (data: any) => void;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {data?.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl p-3 flex flex-col gap-2 hover:shadow-md transition"
          >
            <div className="bg-[#F5F6FA] rounded-lg p-3 flex justify-center items-center">
              <Image
                src="/assets/components/SAPimage.png"
                alt="preview"
                width={120}
                height={160}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Image
                  src="/assets/components/pdf_format.svg"
                  alt="pdf"
                  width={18}
                  height={18}
                />
                <p className="text-sm font-medium truncate">{item.item_name}</p>
              </div>
              <div className="flex gap-1">
                <RowActionMenu
                  trigger={
                    <Button
                      variant="ghost"
                      className="h-8 w-8 rounded-md  flex items-center justify-center "
                    >
                      <MoreVertical size={16} className="text-[#525866]" />
                    </Button>
                  }
                  actions={[
                    {
                      label: "View",
                      icon: <Eye size={16} />,
                      onClick: () => setOpen(true),
                      visible: true,
                    },
                    {
                      label: "Edit",
                      icon: <PencilLine size={16} />,
                      onClick: () => console.log("Edit", item.id),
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
              </div>
            </div>
          </div>
        ))}
      </div>

      {data?.length > 1 && (
        <DataTablePagination
          page={pagination?.page}
          totalPages={pagination?.totalPage}
          onChange={onPageChange}
        />
      )}
    </div>
  );
}
