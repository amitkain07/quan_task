"use client";
import { Button, Input, RowActionMenu } from "@spmfrontend/ui-components";
import { useState, useMemo, useEffect } from "react";
import {
  LayoutGrid,
  List,
  Search,
  Upload,
  Eye,
  PencilLine,
  Trash2,
  MoreVertical,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";

import Image from "next/image";
import DocumentsGridView from "./DocumentGridVeiw";
import DocumentsTableView from "./DocumentsTableView";
import ViewFileModal from "./ViewFileModal";
import { useDataStore } from "@/app/store/data.store";
import { apiGet } from "@/app/helper/api";
const columns = [
  "Document Name",
  "Assign to Client",
  "Assign to Job",
  "Status",
  "Uploaded Date & Time",
  "Uploaded By",
  "Action",
];

export default function ListingTable({ setOpenUploadFile }: any) {
  const [view, setView] = useState<"list" | "grid">("list");
  const [sort, setSort] = useState<"asc" | "desc">("asc");
  const [open, setOpen] = useState(false);
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const docsList = cache["docsList"];
  const ListData = Array.isArray(docsList?.data?.data)
    ? docsList.data.data
    : [];

  const isLoading = docsList?.loading === true;
  const [pagination, setPagination] = useState<{
    page: number;
    limit: number;
  }>({
    page: 1,
    limit: 12,
  });

  const totalPages = Math.max(1, Math.ceil(ListData.length / pagination.limit));

  const handlePageChange = (data: any) => {
    setPagination((prev) => ({
      ...prev,
      page: data?.page || 1,
    }));
  };

  const paginatedDocuments = useMemo(() => {
    const start = (pagination.page - 1) * pagination.limit;
    return ListData.slice(start, start + pagination.limit);
  }, [ListData, pagination.page, pagination.limit]);

  useEffect(() => {
    if (pagination.page > totalPages) {
      setPagination((prev) => ({ ...prev, page: 1 }));
    }
  }, [totalPages]);

  const getDocsList = () => {
    customfetch("docsList", () =>
      apiGet<any>("/folders/docs/list").then((r) => r.data),
    );
  };

  useEffect(() => {
    getDocsList();
  }, []);

  return (
    <>
      <ViewFileModal open={open} onOpenChange={setOpen} />
      <div className="flex flex-col gap-3 ">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-base text-[#0A0D14] px-1">
            Recent Added
          </h3>
          <div className="px-3 flex gap-3">
            <div className="relative w-[320px]">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
              />
              <Input
                placeholder="Search  documents"
                className="w-full pl-10 bg-white"
              />
            </div>
            <Button
              variant="secondary"
              className="bg-white border border-gray-200 "
            >
              <SlidersHorizontal />
            </Button>
            <div className="bg-white rounded-xl border border-gray-200">
              <Button
                onClick={() => setView("list")}
                variant="secondary"
                className={`bg-white rounded-r-none border border-transparent border-r-gray-200 hover:border-transparent hover:border-r hover:border-r-gray-200 ${
                  view === "list" ? "bg-gray-100" : ""
                }`}
              >
                <List />
              </Button>
              <Button
                onClick={() => setView("grid")}
                variant="secondary"
                className={`bg-white  border-none rounded-l-none ${
                  view === "grid" ? "bg-gray-100" : ""
                }`}
              >
                <LayoutGrid />
              </Button>
            </div>
            <Button
              onClick={() => setOpenUploadFile(true)}
              className="bg-[#375DFB] text-white font-medium hover:bg-[#1e49f5] "
            >
              <Upload size={16} />
              Upload Document
            </Button>
          </div>
        </div>
        {view === "list" && (
          <div className={`pr-3 pl-1 h-[calc(100vh-365px)] overflow-y-auto `}>
            <DocumentsTableView
              columns={columns}
              data={paginatedDocuments}
              pagination={{
                ...pagination,
                totalPage: totalPages,
              }}
              onPageChange={handlePageChange}
              sortDirection={sort}
              onSortChange={setSort}
              loading={isLoading}
              renderRow={(item: any) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 border-b border-[#E5E5E5] "
                >
                  <td className="py-3 px-4 text-sm font-medium text-[#0A0A0A] whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Image
                        src="/assets/components/pdf_format.svg"
                        alt="file"
                        width={20}
                        height={20}
                      />
                      {item.item_name}
                    </div>
                  </td>

                  <td className="py-3 px-2 text-sm font-medium text-[#0A0A0A] whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Image
                        src="/assets/components/avatar.svg"
                        alt={"profile"}
                        width={24}
                        height={24}
                        className="rounded-full"
                      />
                      {"Dianne Russell"}
                    </div>
                  </td>

                  <td className="py-3 px-2 text-sm font-medium text-center text-[#0A0A0A]">
                    {"BAS"}
                  </td>

                  <td className="py-3 px-2 text-sm flex ">
                    <p
                      className={`px-2 py-1 flex items-center justify-center rounded-md text-xs font-medium ${
                        item.document_status === "APPROVED"
                          ? "bg-green-50 text-green-700 border border-green-700"
                          : item.document_status === "PENDING"
                          ? "bg-yellow-50 text-yellow-700 border  border-yellow-700"
                          : "bg-red-50 text-red-700 border border-red-700"
                      }`}
                    >
                      {item.document_status}
                    </p>
                  </td>

                  <td className="py-3 px-2 text-sm font-medium text-[#0A0A0A]  text-center">
                    {new Date(item.updated_at).toLocaleDateString()}{" "}
                    {new Date(item.updated_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>

                  <td className="py-2 px-2 text-sm font-medium text-center text-[#0A0A0A]">
                    {item.business_user.first_name}
                  </td>

                  <td className="py-3 px-2 flex gap-2">
                    <Button
                      onClick={() => setOpen(true)}
                      variant="ghost"
                      className="h-8 w-8 rounded-md border flex items-center justify-center border-[#525866]"
                    >
                      <Eye size={16} className="text-[#525866]" />
                    </Button>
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
          </div>
        )}
        {view === "grid" && (
          <div className="pr-3 pl-1 h-[calc(100vh-365px)] overflow-y-auto">
            {ListData?.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <p className="text-sm font-medium">No documents found</p>
                <p className="text-xs text-gray-400 mt-1">
                  Upload a document to get started
                </p>
              </div>
            ) : (
              <DocumentsGridView
                data={paginatedDocuments}
                pagination={{
                  ...pagination,
                  totalPage: totalPages,
                }}
                onPageChange={handlePageChange}
                setOpen={setOpen}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
