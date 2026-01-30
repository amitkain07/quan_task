"use client";

import { useRef, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button
} from "@spmfrontend/ui-components";
import { UploadCloud, X, FileImage, Check, Loader2 } from "lucide-react";

export default function BrochureUploadModal({
  open,
  onClose,
  fileData,
  uploadLoading,
  setFileData,
  addBrochureContent
}: {
  open: boolean;
  onClose: () => void;
  fileData: any;
  uploadLoading: boolean;
  setFileData: any;
  addBrochureContent: any;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showError, setShowError] = useState<boolean>(false);
  const [uploadedFileSize, setUploadedFileSize] = useState<number>(0);

  // Fake upload progress
  useEffect(() => {
    if (!fileData || !fileData.uploading) return;
    setShowError(false);
    const interval = setInterval(() => {
      setFileData((prev: any) => {
        if (!prev) return null;

        if (prev.progress >= 100) {
          clearInterval(interval);
          return { ...prev, progress: 100, uploading: false };
        }

        return { ...prev, progress: prev.progress + 8 };
      });
    }, 200);

    return () => clearInterval(interval);
  }, [fileData]);

  const handleFileSelect = (file: File) => {
    setShowError(false);
    if(!file) return;
    if (!["application/pdf"].includes(file?.type)) return;
    const MAX_SIZE_MB = 15;
    const MAX_SIZE_BYTES = MAX_SIZE_MB * 1_000_000;
    const sizeMB = (file.size / 1_000_000).toFixed(1);
    setUploadedFileSize(parseFloat(sizeMB));
    if (file.size > MAX_SIZE_BYTES) {
      setShowError(true);
      return;
    };

    setFileData({
      file,
      progress: 0,
      uploading: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[650px] p-0">
        {/* Header */}
        <DialogHeader className="pt-4 px-5">
          <DialogTitle className="text-[17px] font-medium text-center">
            Upload Brochure
          </DialogTitle>
        </DialogHeader>

        {/* Body */}
        <div className="px-6 min-h-[300px]">
          {!fileData && (
            <div
              onClick={() => inputRef.current?.click()}
              className="h-[300px] border border-dashed border-[#CDD0D5] rounded-[12px] p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#4D4DFE] transition"
            >
              <UploadCloud className="h-8 w-8 text-muted-foreground mb-4" />
              <p className="font-medium">Drag & Drop files here</p>
              <p className="text-sm text-[#868C98] mt-1">
                Attach a PDF, max file size 15MB.
              </p>

              <Button variant="secondaryoutline" size="sm" className="mt-4 px-5">
                Browse File
              </Button>

              <input
                ref={inputRef}
                type="file"
                hidden
                accept="application/pdf"
                onChange={(e) =>
                  e.target.files && handleFileSelect(e.target.files[0])
                }
              />
            </div>
          )}

          {/* Uploading state */}
          {fileData && (
            <div className="border border-[#E2E4E9] rounded-lg p-4 flex items-center gap-4">
              <FileImage className="h-8 w-8 text-blue-500" />

              <div className="flex-1">
                <p className="text-sm font-medium">
                  {fileData.file.name}
                </p>

                <p className="text-xs text-muted-foreground mb-2 mt-1">
                  {fileData.uploading
                    ? `${fileData.progress >= 100 ? 100 : fileData.progress }% · Uploading...`
                    : 
                    <span className="flex gap-1 items-center text-[12px]">
                        <Check color="green" size={12} />
                        Completed
                    </span>
                    }
                </p>

                <div className="h-2 bg-muted rounded overflow-hidden">
                  <div
                    className="h-full bg-[#375DFB] transition-all duration-200"
                    style={{ width: `${fileData.progress}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => setFileData(null)}
                className="text-muted-foreground hover:text-destructive"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
        {showError && 
          <p className="text-sm text-red-500 px-4 pb-4">
            {`Uploaded File size is ${uploadedFileSize}MB. Please upload a file less than 15MB.`}
          </p>
        }
        {/* Footer */}
        <div className="px-4 pb-4 flex justify-end gap-2">
          <Button disabled={uploadLoading || fileData?.uploading} variant="secondaryoutline" onClick={() => {
            onClose();
            setShowError(false);
          }}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!fileData || fileData.uploading || uploadLoading}
            onClick={() => {
              addBrochureContent();
              setShowError(false);
            }}
        >
            {uploadLoading && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Add Brochure
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}