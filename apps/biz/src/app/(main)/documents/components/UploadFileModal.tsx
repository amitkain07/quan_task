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
import {
  CloudUpload,
  Trash2,
  Minus,
  Loader2,
  Dot,
  CircleAlert,
  Plus,
  Search,
} from "lucide-react";

const clients = [
  { id: "1", name: "Sophia Williams" },
  { id: "2", name: "Emma Wright" },
  { id: "3", name: "Matthew Johnson" },
];

const jobs = [
  { id: "1", name: "Prepare BAS Q1 2025" },
  { id: "2", name: "Prepare BAS Q2 2025" },
  { id: "3", name: "Annual Compliance" },
];

const statuses = [
  { id: "approved", name: "Approved" },
  { id: "pending", name: "Pending" },
];

function fakeUploadApi(onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    let p = 0;
    const interval = window.setInterval(() => {
      p += 10;
      onProgress(p);
      if (p >= 100) {
        window.clearInterval(interval);
        Math.random() > 0.3 ? resolve() : reject();
      }
    }, 300);
  });
}
type FileUploadState = {
  file: File;
  step: "idle" | "uploading" | "failed" | "completed";
  progress: number;
};

export default function UploadFileModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [step, setStep] = useState<
    "idle" | "uploading" | "failed" | "completed"
  >("idle");
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [client, setClient] = useState("");
  const [job, setJob] = useState("");
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [minimized, setMinimized] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const toast = useToast();

  const totalKB = file ? Math.ceil(file.size / 1024) : 0;
  const uploadedKB = Math.ceil((progress / 100) * totalKB);

  const isFormValid =
    !!file && step === "completed" && !!client && !!job && !!status && !loading;

  useEffect(() => {
    if (step !== "uploading") return;
    let cancelled = false;

    const uploadFile = async () => {
      try {
        setProgress(0);
        await fakeUploadApi((p) => {
          if (!cancelled) setProgress(p);
        });
        if (!cancelled) {
          setProgress(100);
          setStep("completed");
        }
      } catch {
        if (!cancelled) setStep("failed");
      }
    };

    uploadFile();
    return () => {
      cancelled = true;
    };
  }, [step]);

  const handleSubmit = async () => {
    if (!isFormValid) return;
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast.push({
        message: (
          <div className="flex flex-col">
            <span className="font-medium">Upload Successful</span>
            <span className="text-sm opacity-80">
              1 Documents have been uploaded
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
    setFile(null);
    setStep("idle");
    setProgress(0);
    setClient("");
    setJob("");
    setStatus(undefined);
    setMinimized(true);
    setFileInputKey((k) => k + 1);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) resetUpload(); //  ensures clean state on close
      }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-black/30" />
        <DialogContent className="w-[700px]">
          <DialogTitle className="text-lg font-semibold text-[#0A0D14]">
            Upload File
          </DialogTitle>

          <div>
            <div className="relative border-2 border-dashed border-[#CDD0D5] hover:border-gray-500 rounded-lg h-[160px] flex flex-col items-center justify-center gap-2">
              <input
                key={fileInputKey}
                type="file"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setFile(f);
                  setProgress(0);
                  setMinimized(true);
                  setStep("uploading");
                }}
              />
              <CloudUpload size={24} />
              <p className="text-sm text-[#0A0D14]">Drag & Drop files here</p>
              <p className="text-sm text-[#525866]">Or</p>
              <span className="text-sm px-3 py-1 border rounded-md bg-white">
                Browse File
              </span>
            </div>

            {file && (
              <div
                className={`rounded-lg border px-2 py-4 mt-4 ${
                  step === "failed" ? "border-red-400" : "border-[#E2E4E9]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <Image
                      src="/assets/components/pdf_format.svg"
                      alt=""
                      width={32}
                      height={32}
                    />
                    <div>
                      <p className="text-sm font-medium text-[#0A0D14]">
                        {file.name}
                      </p>

                      {step === "uploading" && (
                        <p className="text-xs text-[#525866]">
                          {uploadedKB} KB of {totalKB} KB • Uploading...
                        </p>
                      )}

                      {step === "failed" && (
                        <div className="text-[#525866]">
                          <div className="flex items-center gap-1">
                            <span className="text-xs">
                              {uploadedKB} KB of {totalKB} KB
                            </span>
                            <Dot size={18} />
                            <div className="flex items-center gap-1 text-[#0A0D14]">
                              <CircleAlert size={16} className="text-red-500" />
                              <span className="text-sm">Failed</span>
                            </div>
                          </div>
                          <button
                            className="underline text-xs text-red-500"
                            onClick={() => {
                              setProgress(0);
                              setMinimized(true);
                              setStep("uploading");
                            }}
                          >
                            Try Again
                          </button>
                        </div>
                      )}

                      {step === "completed" && (
                        <p className="text-xs text-green-600">
                          {totalKB} KB • Completed
                        </p>
                      )}
                    </div>
                  </div>

                  {step === "completed" && (
                    <div className="flex items-center gap-1">
                      <Button
                        onClick={resetUpload}
                        className="bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent shadow-none p-1"
                      >
                        <Trash2 size={20} className="text-[#525866]" />
                      </Button>
                      <Button
                        onClick={() => setMinimized((v) => !v)}
                        className="bg-[#F6F8FA] text-[#525866] h-6 text-xs border border-[#E2E4E9] hover:bg-[#ecf1f7]"
                      >
                        {minimized ? (
                          <>
                            <Plus size={10} />
                            Assign
                          </>
                        ) : (
                          <>
                            <Minus size={10} />
                            Minimize
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>

                {step === "uploading" && (
                  <Progress value={progress} className="h-1 mt-2" />
                )}

                {step === "completed" && !minimized && (
                  <div className="grid grid-cols-4 gap-2 pt-3">
                    <input
                      value={file.name}
                      readOnly
                      className="h-11 px-2 w-44 border border-[#E2E4E9] rounded-lg text-sm"
                    />

                    <Select value={client} onValueChange={setClient}>
                      <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-sm flex items-center justify-between min-w-0">
                        <SelectValue placeholder="Select client" asChild>
                          <span className="truncate block max-w-full">
                            {client}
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
                          <SelectItem key={c.id} value={c.name}>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-medium flex items-center justify-center">
                                {c.name.charAt(0).toUpperCase()}
                              </div>
                              <span>{c.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={job} onValueChange={setJob}>
                      <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-sm flex items-center justify-between min-w-0">
                        <SelectValue placeholder="Select job" asChild>
                          <span className="truncate block max-w-full">
                            {job}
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
                          <SelectItem key={j.id} value={j.name}>
                            <span className="truncate">{j.name}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger className="h-11 w-44 px-2 border border-[#E2E4E9] rounded-lg text-sm flex items-center justify-between">
                        <SelectValue placeholder="Select Status">
                          {status && (
                            <span
                              className={`px-2 py-1 rounded-lg text-xs font-medium border ${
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
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={() => onOpenChange(false)}
              className="h-9 hover:border-[#515356] px-6 rounded-md border text-sm border-[#E2E4E9] text-[#525866]"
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
