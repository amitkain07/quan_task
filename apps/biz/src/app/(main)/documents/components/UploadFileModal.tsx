"use client";

import {
  Dialog,
  Select,
  DialogPortal,
  DialogContent,
  DialogOverlay,
  DialogTitle,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  Progress,
  Button,
  Input,
  useToast,
} from "@spmfrontend/ui-components";
import { useEffect, useState } from "react";
import Image from "next/image";
import { formatName } from "@/lib/utils";
import {
  CloudUpload,
  Trash2,
  Minus,
  Loader2,
  Plus,
  X,
  Dot,
  CircleAlert,
  Search,
} from "lucide-react";

import { useDataStore } from "@/app/store/data.store";
import { apiGet, apiPost, apiPut } from "@/app/helper/api";
import { clients, jobs, tasks, projects } from "../dummy";

type UploadFile = {
  file: File;
  progress: number;
  status: "uploading" | "failed" | "completed";
  minimized: boolean;
  folder: string;
  client: string;
  job: string;
  project: string;
  task: string;
  uploading: boolean;
};

export default function UploadFileModal({
  open,
  onOpenChange,
  id,
  docsId,
  onSuccess,
  onCancel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id?: string | string[];
  docsId?: string | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const isUpdateMode = !!docsId;
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const toast = useToast();
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const docsFolder = cache["docsFolder"];
  const singleDocs = cache["singleDocs"];
  const modalData = singleDocs?.data?.data ?? null;

  const isFormValid = isUpdateMode
    ? files.length > 0 && files.every((f) => f.status === "completed")
    : false;

  const allFilesReady =
    files.length > 0 &&
    files.every(
      (f) =>
        f.status === "completed" &&
        f.folder &&
        f.client &&
        f.project &&
        f.task &&
        f.job,
    );

  useEffect(() => {
    if (!isUpdateMode) return;
    if (!modalData) return;

    setFiles([
      {
        file: new File([], modalData.item_name ?? "document"),
        progress: 100,
        status: "completed",
        minimized: false,
        folder: modalData.accesses?.[0]?.folder_id ?? "",
        client: modalData.accesses?.[0]?.client_id ?? "",
        project: modalData.accesses?.[0]?.project_id ?? "",
        task: modalData.accesses?.[0]?.task_id ?? "",
        job: modalData.accesses?.[0]?.job_id ?? "",
        uploading: false,
      },
    ]);
  }, [isUpdateMode, modalData]);

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const simulateUpload = (index: number) => {
    let progress = 0;

    const interval = setInterval(() => {
      progress += 10;

      setFiles((prev) =>
        prev.map((f, i) =>
          i === index
            ? {
                ...f,
                progress,
                status: progress >= 100 ? "completed" : "uploading",
              }
            : f,
        ),
      );

      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 300);
  };
  const rawFolders = docsFolder?.data?.data?.[0]?.children ?? [];

  const displayFolders = id
    ? rawFolders.filter((f: any) => f.id === id)
    : rawFolders;

  const getFolders = () => {
    customfetch("docsFolder", () =>
      apiGet<any>("/folders/list").then((r) => r.data),
    );
  };

  const fetchSingleDoc = () => {
    if (!docsId) return;

    customfetch(
      "singleDocs",
      () => apiGet<any>(`/folders/doc/${docsId}`).then((r) => r.data),
      { force: true },
    );
  };

  useEffect(() => {
    getFolders();

    if (docsId) {
      fetchSingleDoc();
    }
  }, [docsId]);

  useEffect(() => {
    if (!docsId) {
      customfetch("singleDocs", async () => null, { force: true });
      resetUpload();
    }
  }, [docsId]);

  const handleSubmitAllFiles = async () => {
    if (!allFilesReady || uploadLoading) return;
    const invalidFiles = files.filter(
      (f) => !f.folder || !f.client || !f.project || !f.task || !f.job,
    );

    if (invalidFiles.length > 0) {
      toast.push({
        message: "Please fill all required fields for each file",
        type: "error",
      });
      return;
    }

    setUploadLoading(true);

    try {
      const formData = new FormData();

      files.forEach((fileData) => {
        formData.append("files[]", fileData.file);
        formData.append("folderIds[]", fileData.folder);
        formData.append("clientIds[]", fileData.client);
        formData.append("projectIds[]", fileData.project);
        formData.append("taskIds[]", fileData.task);
        formData.append("jobIds[]", fileData.job);
      });

      await apiPost<any>("/folders/upload", formData);

      toast.push({
        message: (
          <div className="flex flex-col">
            <span className="font-medium">Upload Successful</span>
            <span className="text-sm opacity-80">
              {files.length}{" "}
              {files.length === 1 ? "Document has" : "Documents have"} been
              uploaded
            </span>
          </div>
        ) as unknown as string,
        type: "success",
      });

      onSuccess?.();
      onOpenChange(false);
      resetUpload();
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to upload documents",
        type: "error",
      });
    } finally {
      setUploadLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!docsId || !isFormValid) return;
    setUpdateLoading(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f.file));
      await apiPut(`/folders/doc/update/${docsId}`, formData);
      onOpenChange(false);
      toast.push({
        message: "document updated successfully",
        type: "success",
      });
      resetUpload();
      onSuccess?.();
    } catch (e: any) {
      toast.push({ message: e?.message || "Update failed", type: "error" });
    } finally {
      setUpdateLoading(false);
    }
  };

  const toggleMinimize = (index: number) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, minimized: !f.minimized } : f)),
    );
  };

  const updateFileField = (
    index: number,
    field: keyof UploadFile,
    value: any,
  ) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, [field]: value } : f)),
    );
  };

  const resetUpload = () => {
    setFiles([]);
    setFileInputKey((k) => k + 1);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          resetUpload();
          onCancel?.();
        }
        onOpenChange(o);
      }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-black/30" />
        <DialogContent className="w-[700px] max-h-[90vh] overflow-x-auto">
          <DialogTitle className="text-lg font-semibold text-[#0A0D14]">
            {isUpdateMode ? "Update Document" : "Upload File"}
          </DialogTitle>

          <div className="relative border-2 border-dashed border-[#CDD0D5] hover:border-[#3f4042] rounded-lg h-[160px] flex flex-col items-center justify-center gap-2">
            <input
              key={fileInputKey}
              type="file"
              multiple={!isUpdateMode}
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => {
                let filesList = Array.from(e.target.files || []);
                if (!filesList.length) return;

                if (isUpdateMode) {
                  filesList = filesList.slice(0, 1);
                }

                const selected = filesList.map((file) => ({
                  file,
                  progress: 0,
                  status: "uploading" as const,
                  minimized: true,
                  folder: "",
                  client: "",
                  job: "",
                  project: "",
                  task: "",
                  uploading: false,
                }));

                setFiles((prev) => {
                  if (isUpdateMode) {
                    if (!prev.length || !selected.length) {
                      return prev;
                    }

                    simulateUpload(0);

                    return [
                      {
                        ...prev[0],
                        file: selected[0].file,
                        progress: 0,
                        status: "uploading",
                        minimized: true,
                      },
                    ];
                  }

                  const startIndex = prev.length;

                  selected.forEach((_, i) => {
                    simulateUpload(startIndex + i);
                  });

                  return [...prev, ...selected];
                });
              }}
            />

            <CloudUpload size={24} />
            <p className="text-sm text-[#0A0D14]">Drag & Drop files here</p>
            <span>Or</span>
            <Button className="bg-white text-black h-10 border-gray-400 border">
              Browse Files
            </Button>
          </div>
          <div>
            {files.map((f, index) => (
              <div
                key={index}
                className={`rounded-lg border px-2 py-4 mt-4  ${
                  f.status === "failed" ? "border-red-400" : "border-[#E2E4E9]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex gap-3 items-start">
                    <Image
                      src="/assets/components/pdf_format.svg"
                      alt=""
                      width={32}
                      height={32}
                    />
                    <div>
                      <p className="text-sm font-medium">{f.file.name}</p>
                      {f.status === "failed" && (
                        <div className="text-[#525866]">
                          <div className="flex items-center gap-1">
                            <span className="text-xs">
                              {Math.ceil(
                                (f.progress / 100) * (f.file.size / 1024),
                              )}{" "}
                              KB of {Math.ceil(f.file.size / 1024)} KB
                            </span>
                            <Dot size={18} />
                            <div className="flex items-center gap-1 text-[#0A0D14]">
                              <CircleAlert size={16} className="text-red-500" />
                              <span className="text-sm">Failed</span>
                            </div>
                          </div>
                          <button
                            className="underline text-xs text-red-500"
                            onClick={() =>
                              setFiles((prev) =>
                                prev.map((file, i) =>
                                  i === index
                                    ? {
                                        ...file,
                                        progress: 0,
                                        status: "uploading",
                                      }
                                    : file,
                                ),
                              )
                            }
                          >
                            Try Again
                          </button>
                        </div>
                      )}
                      {f.status === "uploading" && (
                        <p className="text-xs text-[#525866]">
                          {Math.ceil((f.progress / 100) * (f.file.size / 1024))}{" "}
                          KB of {Math.ceil(f.file.size / 1024)} KB •
                          Uploading...
                        </p>
                      )}
                      {f.status === "completed" && (
                        <p className="text-xs text-green-600">
                          {isUpdateMode
                            ? "Completed"
                            : `${Math.ceil(f.file.size / 1024)} KB • Completed`}
                        </p>
                      )}
                    </div>
                  </div>

                  {f.status === "completed" ? (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => removeFile(index)}
                        className="bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent shadow-none p-1"
                      >
                        <Trash2 size={30} className="text-[#525866]" />
                      </Button>
                      <Button
                        disabled={isUpdateMode}
                        onClick={() => toggleMinimize(index)}
                        className="bg-[#F6F8FA] text-[#525866] h-8 text-xs rounded-2xl border border-[#E2E4E9] hover:bg-[#ecf1f7]"
                      >
                        {f.minimized ? (
                          <>
                            <Minus size={10} />
                            Minimize
                          </>
                        ) : (
                          <>
                            <Plus size={10} />
                            Assign
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <button onClick={() => removeFile(index)}>
                      <X size={16} />
                    </button>
                  )}
                </div>
                {f.status === "uploading" && (
                  <Progress value={f.progress} className="h-1 mt-1" />
                )}
                {f.status === "completed" && (f.minimized || isUpdateMode) && (
                  <div className="border-t border-[#E2E4E9]">
                    <div className="grid grid-cols-4 gap-2 pt-3">
                      <input
                        value={f.file.name}
                        readOnly
                        className="h-11 px-2 w-44 border border-[#E2E4E9] rounded-lg text-base truncate"
                      />
                      <Select
                        value={f.folder}
                        onValueChange={(val) =>
                          updateFileField(index, "folder", val)
                        }
                        disabled={isUpdateMode}
                      >
                        <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                          <SelectValue placeholder="Select folder" asChild>
                            <span className="truncate block max-w-full">
                              {formatName(
                                displayFolders.find(
                                  (fo: any) => fo.id === f.folder,
                                )?.folder_name ?? "",
                              )}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="border border-[#E2E4E9] shadow-lg  bg-white w-64 rounded-lg">
                          <div className="relative w-[215px] border-b pb-1 mb-1 border-[#E2E4E9]">
                            <Search
                              size={16}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                            />
                            <Input
                              placeholder="Search..."
                              className="w-full pl-10 bg-white"
                            />
                          </div>

                          {displayFolders.map((fo: any) => (
                            <SelectItem key={fo.id} value={fo.id}>
                              {formatName(fo.folder_name)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={f.client}
                        onValueChange={(val) =>
                          updateFileField(index, "client", val)
                        }
                        disabled={isUpdateMode}
                      >
                        <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                          <SelectValue placeholder="Select client" asChild>
                            <span className="truncate block max-w-full">
                              {clients.find((c) => c.id === f.client)?.name}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                          <div className="relative w-[215px] border-b pb-1 mb-1 border-[#E2E4E9]">
                            <Search
                              size={16}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                            />
                            <Input
                              placeholder="Search..."
                              className="w-full pl-10 bg-white"
                            />
                          </div>
                          {clients.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={f.job}
                        onValueChange={(val) =>
                          updateFileField(index, "job", val)
                        }
                        disabled={isUpdateMode}
                      >
                        <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                          <SelectValue placeholder="Select job" asChild>
                            <span className="truncate block max-w-full">
                              {jobs.find((j) => j.id === f.job)?.name}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                          <div className="relative w-[215px] border-b pb-1 mb-1 border-[#E2E4E9]">
                            <Search
                              size={16}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                            />
                            <Input
                              placeholder="Search..."
                              className="w-full pl-10 bg-white"
                            />
                          </div>
                          {jobs.map((j) => (
                            <SelectItem key={j.id} value={j.id}>
                              {j.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={f.project}
                        onValueChange={(val) =>
                          updateFileField(index, "project", val)
                        }
                        disabled={isUpdateMode}
                      >
                        <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                          <SelectValue placeholder="Select project" asChild>
                            <span className="truncate block max-w-full">
                              {projects.find((p) => p.id === f.project)?.name}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                          <div className="relative w-[215px] border-b pb-1 mb-1 border-[#E2E4E9]">
                            <Search
                              size={16}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                            />
                            <Input
                              placeholder="Search..."
                              className="w-full pl-10 bg-white"
                            />
                          </div>
                          {projects.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={f.task}
                        onValueChange={(val) =>
                          updateFileField(index, "task", val)
                        }
                        disabled={isUpdateMode}
                      >
                        <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                          <SelectValue placeholder="Select task" asChild>
                            <span className="truncate block max-w-full">
                              {tasks.find((t) => t.id === f.task)?.name}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                          <div className="relative w-[215px] border-b pb-1 mb-1 border-[#E2E4E9]">
                            <Search
                              size={16}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                            />
                            <Input
                              placeholder="Search..."
                              className="w-full pl-10 bg-white"
                            />
                          </div>
                          {tasks.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={() => {
                onOpenChange(false);
                onCancel?.();
                resetUpload();
              }}
              className="h-9 px-6 rounded-md border text-sm border-[#E2E4E9] text-[#525866] hover:border-[#6a6a6c]"
            >
              Cancel
            </button>

            {isUpdateMode ? (
              <button
                disabled={!isFormValid || updateLoading}
                onClick={handleUpdate}
                className={`h-9 px-8 rounded-md text-sm text-white ${
                  !isFormValid || updateLoading
                    ? "bg-[#4D4DFF]/50 cursor-not-allowed"
                    : "bg-[#4D4DFF]"
                }`}
              >
                {updateLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Update"
                )}
              </button>
            ) : (
              <button
                disabled={!allFilesReady || uploadLoading}
                onClick={handleSubmitAllFiles}
                className={`h-9 px-8 rounded-md text-sm text-white ${
                  !allFilesReady || uploadLoading
                    ? "bg-[#4D4DFF]/50 cursor-not-allowed"
                    : "bg-[#4D4DFF]"
                }`}
              >
                {uploadLoading ? <Loader2 className="animate-spin" /> : "Save"}
              </button>
            )}
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
