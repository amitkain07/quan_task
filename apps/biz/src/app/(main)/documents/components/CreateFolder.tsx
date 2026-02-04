"use client";

import { useEffect, useState } from "react";
import { Button } from "@spmfrontend/ui-components";
import { Upload } from "lucide-react";
import Image from "next/image";
import ListingTable from "./ListingTable";
import { useRouter } from "next/navigation";
import UploadFileModal from "./UploadFileModal";
import { useDataStore } from "@/app/store/data.store";
import { apiGet } from "@/app/helper/api";
import { formatName } from "@/lib/utils";

export default function CreateFolder() {
  const [opneUploadFile, setOpenUploadFile] = useState(false);
  const [editDocId, setEditDocId] = useState<string | null>(null);
  const [folders, setFolders] = useState([]);
  const router = useRouter();
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const docsFolder = cache["docsFolder"];
  const docsList = cache["docsList"];

  const getFolders = () => {
    customfetch(
      "docsFolder",
      () => apiGet<any>("/folders/list").then((r) => r.data),
      { force: true },
    );
  };

 useEffect(() => {
  if (!docsFolder) {
    getFolders();
  } else {
    const rawFolders = docsFolder?.data?.data?.[0]?.children ?? [];
    setFolders(rawFolders);
  }
}, [docsFolder]);

useEffect(() => {
  if (!docsList) {
    getDocsList();
  }
}, [docsList]);

  const getDocsList = () => {
    customfetch(
      "docsList",
      () => apiGet<any>(`/folders/docs/list`).then((r) => r.data),
      { force: true },
    );
  };

  const isDataLoaded = Array.isArray(docsFolder?.data?.data);
  const hasFolders = isDataLoaded && folders.length > 0;
  const hasDocsList = (docsList?.data?.data?.length ?? 0) > 0;
  const showEmpty = isDataLoaded && !hasDocsList;
  const isLoading = docsFolder?.loading === true ;

  const handleRoute = (id: any, name: string) => {
    router.push(`/documents/${id}?name=${encodeURIComponent(name)}`);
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

        <div className="flex flex-col w-full">
          {isLoading && (
            <div className="h-48 flex items-center justify-center">
              <span className="h-6 w-6 text-gray-500">
                Loading...
              </span>
            </div>
          )}

          {!isLoading && (
            <>
              <div className="grid grid-cols-5 gap-4">
                {hasFolders &&
                  folders?.map((folder: any) => (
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
                        {formatName(folder.folder_name)}
                      </p>
                      <span className="text-xs font-normal text-[#525866]">
                        {folder.folder_items?.length ?? 0} Files
                      </span>
                    </div>
                  ))}
              </div>
            </>
          )}
        </div>
      </div>
      {hasDocsList && (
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
