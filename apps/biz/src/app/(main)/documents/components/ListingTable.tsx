"use client";
import {
  Button,
  Input,
  RowActionMenu,
  Checkbox,
} from "@spmfrontend/ui-components";
import { useState, useEffect } from "react";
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
  X,
  Download,
  Loader2,
} from "lucide-react";

import Image from "next/image";
import DocumentsGridView from "./DocumentGridVeiw";
import DocumentsTableView from "../../common/CommonTable/ListTableView";
import ViewFileModal from "./ViewFileModal";
import { useDataStore } from "@/app/store/data.store";
import { apiGet, apiDelete, apiPost } from "@/app/helper/api";
import { useToast } from "@spmfrontend/ui-components";
import { useDebounce } from "@/hooks/useDebounce";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { clients, jobs } from "../dummy";

const columns = [
  "Document Name",
  "Assign to Client",
  "Assign to Job",
  "Status",
  "Uploaded Date & Time",
  "Uploaded By",
  "Action",
];

export default function ListingTable({ setOpenUploadFile, setEditDocId }: any) {
  const [view, setView] = useState<"list" | "grid">("list");
  const [sort, setSort] = useState<{
    column: string | null;
    direction: "asc" | "desc";
  }>({
    column: null,
    direction: "asc",
  });
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 1000);
  const [downloading, setDownloading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const docsList = cache["docsList"];
  const docsSearch = cache[`docsSearch-${debouncedSearch}`];
  const activeData = search ? docsSearch : docsList;

  const ListData = Array.isArray(activeData?.data?.data)
    ? activeData.data.data
    : [];

  const showLoading =
    activeData?.loading || !activeData || search !== debouncedSearch;

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
  });
  const totalPages = activeData?.data?.pagination?.totalPages ?? 1;

  const handlePageChange = (data: any) => {
    setPagination((prev) => ({
      ...prev,
      page: data?.page || 1,
    }));
  };

  const getDocsList = () => {
    customfetch(
      "docsList",
      () =>
        apiGet<any>(
          `/folders/docs/list?page=${pagination.page}&limit=${pagination.limit}`,
        ).then((r) => r.data),
      { force: true },
    );
  };

  const searchDocs = (query: string) => {
    customfetch(
      `docsSearch-${query}`,
      () => apiGet<any>(`/folders/search?name=${query}`).then((r) => r.data),
      { force: true },
    );
  };

  const getFolders = () => {
    customfetch(
      "docsFolder",
      () => apiGet<any>("/folders/list").then((r) => r.data),
      { force: true },
    );
  };
  const handleDelete = async (docId: string) => {
    try {
      await apiDelete<any>(`/folders/doc/${docId}`);
      toast.push({
        message: "Document deleted successfully.",
        type: "success",
      });
      getDocsList();
      getFolders();
    } catch (e) {
      console.log(e);
      toast.push({
        message: "Failed to delete document.",
        type: "error",
      });
    }
  };

  const handleOpen = async (docId: string) => {
    try {
      const res = await apiGet<any>(`/folders/doc/download/${docId}`);
      const url = res?.data?.data?.url;

      if (!url) throw new Error("No download URL");

      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      console.log(e);
      toast.push({
        message: "Failed to download document.",
        type: "error",
      });
    }
  };

  const handleDownload = async (docId: string) => {
    try {
      const res = await apiGet(`/folders/doc/download/${docId}`);
      const file = res?.data?.data;

      if (!file?.url) throw new Error("No download URL");

      const zip = new JSZip();

      const response = await fetch(file.url);
      const blob = await response.blob();

      zip.file(file.name || "document", blob);

      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `${file.name || "document"}`);
    } catch (e) {
      console.error(e);
      toast.push({
        message: "Failed to download document.",
        type: "error",
      });
    }
  };

  const downloadAll = async () => {
    if (!selectedIds.length) return;

    setDownloading(true);
    try {
      const res = await apiPost(`/folders/doc/download-multiple`, {
        documentIds: selectedIds,
      });

      const files = res?.data?.data;
      if (!Array.isArray(files) || !files.length) {
        throw new Error("No files");
      }

      const zip = new JSZip();

      await Promise.all(
        files.map(async (file: any) => {
          const response = await fetch(file.url);
          const blob = await response.blob();
          zip.file(file.name || "file", blob);
        }),
      );

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const date = new Date().toISOString().slice(0, 10);
      saveAs(zipBlob, `document-${date}.zip`);
    } catch (e) {
      console.error(e);
      toast.push({
        message: "Failed to download documents.",
        type: "error",
      });
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    if (debouncedSearch.trim()) {
      searchDocs(debouncedSearch);
    } else {
      getDocsList();
    }
  }, [debouncedSearch, pagination.page]);

  useEffect(() => {
    setPagination((p) => ({ ...p, page: 1 }));
  }, [debouncedSearch]);

  return (
    <>
      <ViewFileModal
        open={open}
        onOpenChange={setOpen}
        id={selectedId}
        handleDelete={handleDelete}
        handleDownload={handleDownload}
        handleOpen={handleOpen}
      />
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    searchDocs(search.trim());
                  }
                }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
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
            <Button
              onClick={downloadAll}
              disabled={!selectedIds.length}
              className="bg-[#375DFB] text-white font-medium hover:bg-[#1e49f5] "
            >
              {downloading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <Download size={16} />
                  <span className="font-medium text-sm ">Download All</span>
                </>
              )}
            </Button>
          </div>
        </div>
        {view === "list" && (
          <div className={`pr-3 pl-1 h-[calc(100vh-310px)] overflow-y-auto `}>
            <DocumentsTableView
              columns={columns}
              data={ListData}
              pagination={{
                ...pagination,
                totalPage: totalPages,
              }}
              onPageChange={handlePageChange}
              sortDirection={sort.direction}
              onSortChange={(column, direction) => {
                console.log("Sort requested:", { column, direction });
                setSort({ column, direction });
              }}
              checkbox={true}
              selectedIds={selectedIds}
              setSelectedIds={setSelectedIds}
              loading={showLoading}
              renderRow={(item: any) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 w-full border-b border-[#E5E5E5] "
                >
                  <td className="px-4">
                    <Checkbox
                      checked={selectedIds.includes(item.id)}
                      onCheckedChange={(checked: any) => {
                        setSelectedIds((prev) =>
                          checked
                            ? [...prev, item.id]
                            : prev.filter((id) => id !== item.id),
                        );
                      }}
                    />
                  </td>

                  <td className="py-3 px-4 text-sm font-medium text-[#0A0A0A] whitespace-nowrap">
                    <div className="flex items-center justify-start gap-2">
                      <Image
                        src="/assets/components/pdf_format.svg"
                        alt="file"
                        width={20}
                        height={20}
                      />
                      <p className="max-w-[120px] truncate overflow-x-auto">
                        {item.item_name}
                      </p>
                    </div>
                  </td>

                  <td className="py-3 px-2 text-sm font-medium text-[#0A0A0A] whitespace-nowrap">
                    <div className="flex items-center  gap-2">
                      <Image
                        src="/assets/components/avatar.svg"
                        alt={"profile"}
                        width={24}
                        height={24}
                        className="rounded-full"
                      />
                      <p className="max-w-[100px] truncate overflow-x-auto">
                        {clients.find(
                          (c) => c.id === item.accesses?.[0]?.client_id,
                        )?.name ?? "Dianne Russell"}
                      </p>
                    </div>
                  </td>

                  <td className=" px-2 flex justify-center items-center text-sm font-medium  text-[#0A0A0A]">
                    <p className="max-w-[80px] truncate overflow-x-auto">
                      {jobs.find((c) => c.id === item.accesses?.[0]?.job_id)
                        ?.name ?? "BAS"}
                    </p>
                  </td>

                  <td className=" text-sm  ">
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
                      onClick={() => {
                        if (!item?.id) return;
                        setSelectedId(item.id);
                        setOpen(true);
                      }}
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
                          onClick: () => {
                            setEditDocId(item.id);
                            setOpenUploadFile(true);
                          },
                          visible: true,
                        },
                        {
                          label: "Download",
                          icon: <Download size={16} />,
                          onClick: () => {
                            handleDownload(item.id);
                          },
                          visible: true,
                          variant: "default",
                        },
                        {
                          label: "Delete",
                          icon: <Trash2 size={16} />,
                          onClick: () => {
                            handleDelete(item.id);
                          },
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
          <div className="pr-3 pl-1 h-[calc(100vh-310px)] overflow-y-auto">
            {ListData?.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <p className="text-sm font-medium">No documents found</p>
                <p className="text-xs text-gray-400 mt-1">
                  Upload a document to get started
                </p>
              </div>
            ) : (
              <DocumentsGridView
                data={ListData}
                pagination={{
                  ...pagination,
                  totalPage: totalPages,
                }}
                onPageChange={handlePageChange}
                setOpen={setOpen}
                setSelectedId={setSelectedId}
                handleDelete={handleDelete}
                handleDownload={handleDownload}
                setEditDocId={setEditDocId}
                setOpenUploadFile={setOpenUploadFile}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
