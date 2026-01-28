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
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { foldersData } from "../dummyData";
import {
  CloudUpload,
  Trash2,
  Minus,
  Loader2,
  Plus,
  X,
  Dot,
  CircleAlert,
} from "lucide-react";

const clients = [
  { id: "1", name: "Sophia Williams" },
  { id: "2", name: "Emma Wright" },
  { id: "3", name: "Matthew Johnson" },
];

const projects = [
  { id: "1", name: "Prepare BAS Q1 2025" },
  { id: "2", name: "Prepare BAS Q2 2025" },
  { id: "3", name: "Annual Compliance" },
];

const jobs = [
  { id: "1", name: "Prepare BAS Q1 2025" },
  { id: "2", name: "Prepare BAS Q2 2025" },
  { id: "3", name: "Annual Compliance" },
];

const tasks = [
  { id: "t1", projectId: "1", name: "Collect bank statements" },
  { id: "t2", projectId: "1", name: "Verify GST transactions" },
  { id: "t3", projectId: "1", name: "Prepare BAS draft" },
  { id: "t4", projectId: "2", name: "Review expense invoices" },
  { id: "t5", projectId: "2", name: "Reconcile accounts" },
  { id: "t6", projectId: "2", name: "Finalize BAS submission" },
  { id: "t7", projectId: "3", name: "Prepare financial statements" },
  { id: "t8", projectId: "3", name: "Tax compliance review" },
  { id: "t9", projectId: "3", name: "Lodge annual returns" },
];

const statuses = [
  { id: "approved", name: "Approved" },
  { id: "pending", name: "Pending" },
];

function fakeUploadApi(onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    let p = 0;
    const interval = setInterval(() => {
      p += 10;
      onProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        Math.random() > 0.3 ? resolve() : reject();
      }
    }, 300);
  });
}

type UploadFile = {
  file: File;
  progress: number;
  status: "uploading" | "failed" | "completed";
};

export default function UploadFileModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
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
  const uploadingRef = useRef(false);
  const toast = useToast();

  const isFormValid =
    files.length > 0 &&
    files.every((f) => f.status === "completed") &&
    !!client &&
    !!project &&
    !!status &&
    !!task &&
    !!job &&
    !loading;

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (uploadingRef.current) return;

    const index = files.findIndex((f) => f.status === "uploading");
    if (index === -1) return;

    uploadingRef.current = true;

    fakeUploadApi((p) => {
      setFiles((prev) =>
        prev.map((f, i) => (i === index ? { ...f, progress: p } : f)),
      );
    })
      .then(() => {
        setFiles((prev) =>
          prev.map((f, i) =>
            i === index ? { ...f, progress: 100, status: "completed" } : f,
          ),
        );
      })
      .catch(() => {
        setFiles((prev) =>
          prev.map((f, i) => (i === index ? { ...f, status: "failed" } : f)),
        );
      })
      .finally(() => {
        uploadingRef.current = false;
      });
  }, [files]);

  useEffect(() => {
    setTask("");
  }, [project]);

  const selectedProjectId = projects.find((p) => p.name === project)?.id;
  const filteredTasks = tasks.filter((t) => t.projectId === selectedProjectId);

  const handleSubmit = async () => {
    if (!isFormValid) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 2000));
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
      onOpenChange(false);
      resetUpload();
    } finally {
      setLoading(false);
    }
  };

  const resetUpload = () => {
    setFiles([]);
    setClient("");
    setProject("");
    setTask("");
    setJob("");
    setFolder("");
    setStatus(undefined);
    setMinimized(true);
    setFileInputKey((k) => k + 1);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) resetUpload();
      }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-black/30" />
        <DialogContent className="w-[700px] max-h-[90vh] overflow-x-auto">
          <DialogTitle className="text-lg font-semibold text-[#0A0D14]">
            Upload File
          </DialogTitle>

          <div className="relative border-2 border-dashed border-[#CDD0D5] hover:border-[#3f4042] rounded-lg h-[160px] flex flex-col items-center justify-center gap-2">
            <input
              key={fileInputKey}
              type="file"
              multiple
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => {
                const selected = Array.from(e.target.files || []).map((f) => ({
                  file: f,
                  progress: 0,
                  status: "uploading" as const,
                }));
                if (!selected.length) return;
                setFiles((prev) => [...prev, ...selected]);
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
                  <Select value={folder} onValueChange={setFolder}>
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select folder" asChild>
                        <span className="truncate block max-w-full">
                          {folder}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="border border-[#E2E4E9] shadow-lg  bg-white w-64 rounded-lg">
                      {foldersData.map((f) => (
                        <SelectItem key={f.id} value={f.name}>
                          {f.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={client} onValueChange={setClient}>
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select client" asChild>
                        <span className="truncate block max-w-full">
                          {client}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                      {clients.map((c) => (
                        <SelectItem key={c.id} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={job} onValueChange={setJob}>
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select job" asChild>
                        <span className="truncate block max-w-full">{job}</span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                      {jobs.map((j) => (
                        <SelectItem key={j.id} value={j.name}>
                          {j.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={project} onValueChange={setProject}>
                    <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                      <SelectValue placeholder="Select project" asChild>
                        <span className="truncate block max-w-full">
                          {project}
                        </span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                      {projects.map((p) => (
                        <SelectItem key={p.id} value={p.name}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {project && (
                    <Select value={task} onValueChange={setTask}>
                      <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-base flex items-center justify-between min-w-0">
                        <SelectValue placeholder="Select task" asChild>
                          <span className="truncate block max-w-full">
                            {task}
                          </span>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="border border-[#E2E4E9] shadow-lg bg-white w-64 rounded-lg">
                        {filteredTasks.map((t) => (
                          <SelectItem key={t.id} value={t.name}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <Select value={status} onValueChange={setStatus}>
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
                  </Select>
                </div>
              </div>
            )}

          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={() => onOpenChange(false)}
              className="h-9 px-6 rounded-md border text-sm"
            >
              Cancel
            </button>
            <button
              disabled={!isFormValid}
              onClick={handleSubmit}
              className={`h-9 px-8 rounded-md text-sm text-white ${
                !isFormValid
                  ? "bg-[#4D4DFF]/50 cursor-not-allowed"
                  : "bg-[#4D4DFF]"
              }`}
            >
              {loading ? <Loader2 className="animate-spin" /> : "Save"}
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
