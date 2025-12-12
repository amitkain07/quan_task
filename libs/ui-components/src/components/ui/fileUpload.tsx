"use client"

import React, { useRef, useState } from "react";
import { Building2, X } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import CropModal from "./cropModal";

interface FileUploadProps {
    onFileChange: (file: File | null) => void;
    logoUrl?: string | null;
    className?: string;
    fileError?: any
    removeFileError?: any
}

export function FileUpload({ onFileChange, logoUrl, className, fileError, removeFileError }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<any>(null);
    const [cropModalOpen, setCropModalOpen] = useState(false);
    const [tempImage, setTempImage] = useState<any>(null);

    const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: any) => {
        const files = e?.target?.files;
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (files && files.length > 0) {
            const file = files[0];
            const droppedFile = file;
            onFileChange(droppedFile);
        }
    };

    const handleFileInputChange = (e: any) => {
        const files = e?.target?.files;
        if (files && files[0]) {
            const selectedFile = files[0];
            const reader: FileReader = new FileReader();
            reader.onload = () => {
                setTempImage(reader.result);
                setCropModalOpen(true);
            };
            reader.readAsDataURL(selectedFile);
            e.target.value = null;
        }
    };

    const removeFile = () => {
        onFileChange(null);
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleCancelCrop = () => {
        setCropModalOpen(false);
        setTempImage(null);
    };

    const handleCroppedImage = (croppedBlob: Blob) => {
        const croppedFile = new File([croppedBlob], "cropped.jpg", { type: "image/jpeg" });
        onFileChange(croppedFile);
        setCropModalOpen(false);
        setTempImage(null);
    };

    return (
        <div className={cn("", className)}>
            {cropModalOpen && (
                <CropModal
                    image={tempImage}
                    onClose={() => handleCancelCrop()}
                    onCropComplete={handleCroppedImage}
                />
                )}
            <div
                className={cn(
                    "p-2 w-full flex items-center justify-between border-2 border-input rounded-lg text-center transition-colors",
                    dragActive
                        ? "border-primary bg-primary/5"
                        : "focus-within:border-ring"
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                {logoUrl ? (
                    <div className="flex w-full items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-1 flex items-center justify-center h-12 w-12 rounded-full overflow-hidden bg-muted">
                                <img src={logoUrl} className="text-muted-foreground object-contain" />
                            </div>
                            <div className="">
                                <p className="text-sm font-medium">Company Logo <span className="text-xs font-normal text-muted-foreground">(Optional)</span></p>
                                <p className="text-xs text-muted-foreground">
                                    Min 400×400px, PNG or JPEG
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={removeFile}
                            className="h-9 px-4"
                        >
                            Remove
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col w-full justify-start">
                        <div className="flex w-full items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-muted">
                                    <Building2 className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Company Logo <span className="text-xs font-normal text-muted-foreground">(Optional)</span></p>
                                    <p className="text-xs text-muted-foreground">
                                        Min 400×400px, PNG or JPEG
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <label className="cursor-pointer">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        className="sr-only"
                                        accept="image/png,image/jpeg,image/jpg"
                                        onChange={handleFileInputChange}
                                    />
                                    <Button onClick={handleUploadClick} type="button" variant="outline" size="sm" className="h-9 px-4 hover:scale-[1.02] active:scale-[0.98]">
                                        Upload
                                    </Button>
                                </label>
                            </div>
                        </div>
                        {fileError?.showError &&
                            <div className="flex items-center justify-between bg-[#FDEDF0] rounded-[8px] p-2 mt-2">
                                <div className="flex items-center gap-2">
                                    <span><img src="assets/login/error-info.svg" className="h-4" alt="info icon" /></span>
                                    <span className="text-[#0A0D14] font-[400] text-[12px]">{fileError?.message}</span>
                                </div>
                                <span onClick={removeFileError} className="cursor-pointer"><X className="h-4" /></span>
                            </div>
                        }
                    </div>
                )}
            </div>
        </div>
    );
}