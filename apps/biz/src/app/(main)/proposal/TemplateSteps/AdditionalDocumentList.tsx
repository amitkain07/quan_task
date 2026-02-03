"use client";

import { Button } from "@spmfrontend/ui-components";
import { FileText } from "lucide-react";

export default function AdditionalDocumentsList({
    originalPdfUrl,
}: {
    originalPdfUrl: any;
}) {
    const getFileType = (name: string) => {
        if (name.toLowerCase().endsWith(".pdf")) return <img src="/assets/components/pdf_format.svg" alt="pdf" />;
        if (name.toLowerCase().endsWith(".doc") || name.toLowerCase().endsWith(".docx")) return <img src="/assets/components/docx_format.svg" alt="doc" />;
        return <FileText size={28} className="text-gray-400" />;
    };


    return (
        <div className="bg-white rounded-xl p-6 space-y-6">
            <div>
                <h3 className="text-[18px] font-medium">Additional Documents</h3>
                <p className="text-[14px] text-[#525866]">
                    Please review and sign the following documents if applicable.
                </p>
            </div>

            <div className="space-y-4">
                {originalPdfUrl?.map((doc: any, i: number) => {
                    const type = getFileType(doc?.originalName);

                    return (
                        <div
                            key={i}
                            className="flex items-center justify-between border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-50 transition"
                        >
                            <div className="flex items-center gap-3">
                                {type}
                                <span className="font-medium text-[14px]">{doc?.originalName}</span>
                            </div>

                            <Button
                                variant="default"
                                size="sm"
                                className="bg-[#FF4405] hover:bg-[#e63a00] text-white text-[14px] "
                                onClick={() => window.open(doc?.original_pdf_url, "_blank")}
                            >
                                View
                            </Button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
