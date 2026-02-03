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
import { formatFolderName } from "@/lib/utils";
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

const clients = [
  { id: "0d2b1b2c-9a33-4f8c-9c2e-9e9e6b6b3c11", name: "Sophia Williams" },
  { id: "7c1e8d44-6f2a-4fbb-b8a2-4e65b87c4b90", name: "Emma Wright" },
  { id: "c58b78fd-7a67-4e3b-a1f2-8b2c9c9f1a21", name: "Matthew Johnson" },
];

const projects = [
  { id: "a4d2e3f1-1b23-4f9a-9b32-2f9b5c3c9e11", name: "Prepare BAS Q1 2025" },
  { id: "b7c2d8e9-3f11-4a8b-a1e2-7d4b9f2e6c44", name: "Prepare BAS Q2 2025" },
  { id: "d9e8c1b2-5f44-4c8a-9a2e-1c7b8e2f9a33", name: "Annual Compliance" },
];

const jobs = [
  { id: "e1f2a3b4-7c8d-4e9f-8a1b-2c3d4e5f6a11", name: "Prepare BAS Q1 2025" },
  { id: "f2a3b4c5-8d9e-4f1a-b2c3-d4e5f6a7b822", name: "Prepare BAS Q2 2025" },
  { id: "a3b4c5d6-9e1f-4a2b-8c3d-e4f5a6b7c933", name: "Annual Compliance" },
];

const tasks = [
  {
    id: "1a2b3c4d-5e6f-4a8b-9c1d-e2f3a4b5c601",
    name: "Collect bank statements",
  },
  {
    id: "2b3c4d5e-6f7a-4b8c-9d1e-f2a3b4c5d602",
    name: "Verify GST transactions",
  },
  { id: "3c4d5e6f-7a8b-4c9d-a1e2-f3b4c5d6e603", name: "Prepare BAS draft" },
];

const statuses = [
  { id: "approved", name: "Approved" },
  { id: "pending", name: "Pending" },
];

type UploadFile = {
  file: File;
  progress: number;
  status: "uploading" | "failed" | "completed";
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
  const [task, setTask] = useState("");
  const [client, setClient] = useState("");
  const [job, setJob] = useState("");
  const [project, setProject] = useState("");
  const [folder, setFolder] = useState("");
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [minimized, setMinimized] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [updateLoading, setUpdateLoading] = useState(false);
  const toast = useToast();
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const docsFolder = cache["docsFolder"];
  const singleDocs = cache["singleDocs"];
  const modalData = singleDocs?.data?.data ?? null;

  const isFormValid = isUpdateMode
    ? files.length > 0 && files.every((f) => f.status === "completed")
    : files.length > 0 &&
      files.every((f) => f.status === "completed") &&
      !!client &&
      !!project &&
      !!task &&
      // !!status &&
      !!job &&
      !loading;

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (!isUpdateMode) return;
    if (!modalData?.accesses?.length) return;

    const access = modalData.accesses[0];

    setFolder(access.folder_id || "");
    setClient(access.client_id || "");
    setProject(access.project_id || "");
    setTask(access.task_id || "");
    setJob(access.job_id || "");
  }, [isUpdateMode, modalData]);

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
    customfetch(
      "docsFolder",
      async () => await apiGet<any>("/folders/list").then((r) => r.data),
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

  const handleSubmit = async () => {
    if (!isFormValid) return;

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("folderId", folder);
      formData.append("clientId", client);
      formData.append("projectId", project);
      formData.append("taskId", task);
      formData.append("jobId", job);

      files.forEach((f) => {
        formData.append("files", f.file);
      });

      await apiPost<any>("/folders/upload", formData);

      toast.push({
        message: (
          <div className="flex flex-col">
            <span className="font-medium">Upload Successful</span>
            <span className="text-sm opacity-80">
              {files.length} Documents have been uploaded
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
        message: err?.message || "Failed to upload document",
        type: "error",
      });
    } finally {
      setLoading(false);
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

  const resetUpload = () => {
    setFiles([]);
    setClient("");
    setProject("");
    setTask("");
    setJob("");
    setFolder("");
    // setStatus(undefined);
    setMinimized(true);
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
                }));

                setFiles((prev) => {
                  const base = isUpdateMode ? [] : prev;
                  const startIndex = base.length;

                  selected.forEach((_, i) => simulateUpload(startIndex + i));

                  return [...base, ...selected];
                });

                setMinimized(true);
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
                className={`rounded-lg border px-2 py-4 mt-4 ${
                  f.status === "failed" ? "border-red-400" : "border-[#E2E4E9]"
                }`}
              >
                <div className="flex items-center justify-between">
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
                          {Math.ceil(f.file.size / 1024)} KB • Completed
                        </p>
                      )}
                    </div>
                  </div>

                  {index === 0 && f.status === "completed" ? (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={resetUpload}
                        className="bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent shadow-none p-1"
                      >
                        <Trash2 size={30} className="text-[#525866]" />
                      </Button>
                      <Button
                        disabled={isUpdateMode}
                        onClick={() => setMinimized((v) => !v)}
                        className="bg-[#F6F8FA] text-[#525866] h-8 text-xs rounded-2xl border border-[#E2E4E9] hover:bg-[#ecf1f7]"
                      >
                        {minimized ? (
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
              </div>
            ))}
          </div>

          {files.length > 0 &&
            files.every((f) => f.status === "completed") &&
            minimized && (
              <div className="rounded-lg border px-2 py-4 mt-2 border-[#E2E4E9]">
                <div className="grid grid-cols-4 gap-2 pt-3">
                  <input
                    value={
                      files.length === 1
                        ? files[0].file.name
                        : `${files.length} files selected`
                    }
                    readOnly
                    className="h-11 px-2 w-44 border border-[#E2E4E9] rounded-lg text-base truncate"
                  />
                  <Select
                    value={folder}
                    onValueChange={setFolder}
                    disabled={isUpdateMode}
                  >
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select folder" asChild>
                        <span className="truncate block max-w-full">
                          {formatFolderName(
                            displayFolders.find((f: any) => f.id === folder)
                              ?.folder_name ?? "",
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
                      {displayFolders.map((f: any) => (
                        <SelectItem key={f.id} value={f.id}>
                          {formatFolderName(f.folder_name)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={client}
                    onValueChange={setClient}
                    disabled={isUpdateMode}
                  >
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select client" asChild>
                        <span className="truncate block max-w-full">
                          {clients.find((c) => c.id === client)?.name}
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
                    value={job}
                    onValueChange={setJob}
                    disabled={isUpdateMode}
                  >
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select job" asChild>
                        <span className="truncate block max-w-full">
                          {jobs.find((j) => j.id === job)?.name}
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
                    value={project}
                    onValueChange={setProject}
                    disabled={isUpdateMode}
                  >
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select project" asChild>
                        <span className="truncate block max-w-full">
                          {projects.find((p) => p.id === project)?.name}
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
                    value={task}
                    onValueChange={setTask}
                    disabled={isUpdateMode}
                  >
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select task" asChild>
                        <span className="truncate block max-w-full">
                          {tasks.find((t) => t.id === task)?.name}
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

                  {/* <Select value={status} onValueChange={setStatus} disabled={isUpdateMode}>
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9]  rounded-lg text-base font-normal flex items-center justify-between">
                      <SelectValue
                        placeholder="Select status"
                        asChild
                      >
                        {status && (
                          <span
                            className={`px-2 py-1 leading-none truncate rounded-lg text-xs border ${
                              status === "approved"
                                ? "bg-[#C6EDE5] text-[#287F6E] border-[#65dfc7]"
                                : "bg-[#FFE4DB] text-[#FF784B] border-[#ea9d83]"
                            }`}
                          >
                            {statuses.find((s) => s.id === status)?.name}
                          </span>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-44 px-1 py-1 rounded-lg">
                      {statuses.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          <span
                            className={`px-2 py-1 rounded-lg text-xs font-medium border ${
                              s.id === "approved"
                                ? "bg-[#C6EDE5] text-[#287F6E] border-[#65dfc7]"
                                : "bg-[#FFE4DB] text-[#FF784B] border-[#ea9d83]"
                            }`}
                          >
                            {s.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select> */}
                </div>
              </div>
            )}

          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={() => {
                onOpenChange(false);
                onCancel?.();
                resetUpload();
              }}
              className="h-9 px-6 rounded-md border text-sm"
            >
              Cancel
            </button>
            <button
              disabled={!isFormValid}
              onClick={isUpdateMode ? handleUpdate : handleSubmit}
              className={`h-9 px-8 rounded-md text-sm text-white ${
                !isFormValid || loading || updateLoading
                  ? "bg-[#4D4DFF]/50 cursor-not-allowed"
                  : "bg-[#4D4DFF]"
              }`}
            >
              {isUpdateMode ? (
                updateLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Update"
                )
              ) : loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Save"
              )}
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
