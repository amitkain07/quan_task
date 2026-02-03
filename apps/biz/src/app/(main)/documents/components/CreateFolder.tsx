"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogContent,
  DialogOverlay,
  DialogTitle,
  DialogClose,
  Button,
  DataTablePagination,
  useToast,
} from "@spmfrontend/ui-components";
import { Loader2, Plus, Upload } from "lucide-react";
import Image from "next/image";
import ListingTable from "./ListingTable";
import { useRouter } from "next/navigation";
import UploadFileModal from "./UploadFileModal";
import { useDataStore } from "@/app/store/data.store";
import { apiGet, apiPost } from "@/app/helper/api";
import { formatFolderName } from "@/lib/utils";

export default function CreateFolder() {
  const [open, setOpen] = useState(false);
  const [opneUploadFile, setOpenUploadFile] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editDocId, setEditDocId] = useState<string | null>(null);
  const toast = useToast();
  const ITEMS_PER_PAGE = 4;
  const router = useRouter();
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const docsFolder = cache["docsFolder"];

  const rawFolders = docsFolder?.data?.data?.[0]?.children ?? [];

  const totalPages = Math.ceil(rawFolders.length / ITEMS_PER_PAGE);

  const paginatedFolders = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return rawFolders?.slice(start, start + ITEMS_PER_PAGE);
  }, [rawFolders, page]);

  const getFolders = () => {
    customfetch(
      "docsFolder",
       () =>  apiGet<any>("/folders/list").then((r) => r.data),
      { force: true },
    );
  };

  useEffect(() => {
    getFolders();
  }, []);

  const handleSubmit =  () => {
    if (!folderName.trim()) return;
    setLoading(true);
     apiPost("/folders/create", { folder_name: folderName })
      .then((res) => {
        if (res?.data?.success) {
          toast.push({
            message: "New folder created successfully",
            type: "success",
          });

          setFolderName("");
          setLoading(false);
          setOpen(false);
          getFolders();
        }
      })
      .catch((err) => {
        console.log("Error creating Folder:", err);
        setLoading(false);
        toast.push({
          message: err?.message?.[0] || "Failed to create Folder",
          type: "error",
        });
      });
  };

  const getDocsList = () => {
    customfetch(
      "docsList",
       () => apiGet<any>(`/folders/docs/list`).then((r) => r.data),
      { force: true },
    );
  };

  const isDataLoaded = Array.isArray(docsFolder?.data?.data);
  const hasFolders = isDataLoaded && rawFolders?.length > 0;
  const showEmpty = isDataLoaded && rawFolders?.length === 0;
  const isLoading = docsFolder?.loading === true;

  const handleRoute = (id: any, name: string) => {
    router.push(`/documents/${id}?name=${name}`);
  };

  return (
    <>
      <div className="flex  gap-5">
        <UploadFileModal
          open={opneUploadFile}
          onOpenChange={setOpenUploadFile}
          docsId={editDocId}
          onSuccess={() => {
            getDocsList();
            getFolders();
          }}
          onCancel={() => setEditDocId(null)}
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="flex h-32 w-56 flex-shrink-0 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E5E7EB] bg-white text-sm font-semibold text-[#525866] hover:bg-[#F9FAFB]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E5E7EB]">
                <Plus size={16} />
              </span>
              Add New Folder
            </button>
          </DialogTrigger>

          <DialogPortal>
            <DialogOverlay className="fixed inset-0 z-40 bg-black/30" />
            <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg focus:outline-none">
              <div className="flex flex-col gap-2">
                <Image
                  src="./icons/IconFolder.svg"
                  alt="folderimg"
                  width={40}
                  height={40}
                />
                <DialogTitle className="text-base font-semibold text-[#0A0D14]">
                  Add Folder
                </DialogTitle>
              </div>

              <div className="mt-1">
                <input
                  type="text"
                  placeholder="Folder name"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5E7EB] px-3 text-sm text-[#0A0D14] placeholder:text-[#868C98] focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <DialogClose asChild>
                  <button className="h-10 w-44 rounded-md border border-[#E5E7EB] px-4 text-sm font-medium text-[#525866] hover:bg-[#F9FAFB]">
                    Cancel
                  </button>
                </DialogClose>

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="h-10 flex items-center justify-center w-44 rounded-md bg-[#4D4DFF] px-4 text-sm font-medium text-white hover:bg-[#4338CA]"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Add Folder"
                  )}
                </button>
              </div>
            </DialogContent>
          </DialogPortal>
        </Dialog>
        <div className="flex flex-col w-full">
          {isLoading && (
            <div className="h-48 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
            </div>
          )}

          {!isLoading && (
            <>
              <div className="grid grid-cols-4 gap-4">
                {hasFolders &&
                  paginatedFolders.map((folder: any) => (
                    <div
                      key={folder.id}
                      onClick={() => handleRoute(folder.id, folder.folder_name)}
                      className="flex h-32  flex-col items-center justify-center gap-1 rounded-xl bg-white shadow-sm cursor-pointer hover:bg-[#F9FAFB]"
                    >
                      <Image
                        src="./icons/folder-2.svg"
                        alt="folder"
                        width={50}
                        height={50}
                      />
                      <p className="text-sm font-medium text-[#0A0D14]">
                        {formatFolderName(folder.folder_name)}
                      </p>
                      <span className="text-xs font-normal text-[#525866]">
                        {folder.folder_items?.length ?? 0} Files
                      </span>
                    </div>
                  ))}
              </div>

              {hasFolders && (
                <DataTablePagination
                  page={page}
                  totalPages={totalPages}
                  onChange={(data) => setPage(data.page)}
                />
              )}
            </>
          )}
        </div>
      </div>
      {hasFolders && (
        <div className="mt-4 ">
          <ListingTable
            setOpenUploadFile={setOpenUploadFile}
            setEditDocId={setEditDocId}
          />
        </div>
      )}
      {showEmpty && (
        <div className="min-h-80 mt-8 flex  justify-center items-center">
          <div className="flex flex-col gap-3 items-center">
            <Image
              src="./assets/components/folderEmpty.svg"
              alt="emptyFolder"
              width={120}
              height={120}
            />
            <div className="flex flex-col items-center">
              <h2 className="font-medium text-lg text-[#0A0D14]">
                No documents
              </h2>
              <p className="w-[65%] text-center font-normal text-sm text-[#525866]">
                No documents uploaded yet. Start by uploading your first file.
              </p>
            </div>
            <Button
              onClick={() => setOpenUploadFile(true)}
              className="bg-[#375DFB] text-white font-medium hover:bg-[#1e49f5]"
            >
              <Upload size={16} />
              Upload Document
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
