"use client"

import React, { useRef, useState } from "react";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileUploadProps {
    onFileChange: (file: File | null) => void;
    logoUrl?: string | null;
    className?: string;
}

export function FileUpload({ onFileChange, logoUrl, className }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<any>(null);

    const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        const files = (e.nativeEvent as any).dataTransfer?.files;
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (files && files.length > 0) {
            const file = files[0];
            const droppedFile = file;
            if (isValidFileType(droppedFile)) {
                onFileChange(droppedFile);
            }
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = (e.nativeEvent as any).dataTransfer?.files;
        if (files && files[0]) {
            const selectedFile = files[0];
            if (isValidFileType(selectedFile)) {
                onFileChange(selectedFile);
            }
        }
    };

    const isValidFileType = (file: File): boolean => {
        const validTypes = ["image/png", "image/jpeg", "image/jpg"];
        return validTypes.includes(file.type);
    };

    const removeFile = () => {
        onFileChange(null);
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click(); // Programmatically trigger the file input
    };

    return (
        <div className={cn("", className)}>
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
                                <Button onClick={handleUploadClick} type="button" variant="outline" size="sm" className="h-9 px-4">
                                    Upload
                                </Button>
                            </label>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}