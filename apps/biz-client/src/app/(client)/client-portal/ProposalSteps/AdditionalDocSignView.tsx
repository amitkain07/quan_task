"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

type Field = {
    id: string;
    type: "signature" | "name" | "email" | "date";
    label: string;
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
};

type FieldValue = {
    value: string;
};

export default function AdditionalDocSignView({
    signaturePdfUrl,
    originalPdfUrl,
    fields,
    setAddDocSignedValue,
    previewMode
}: {
    signaturePdfUrl: string;
    originalPdfUrl: string;
    fields: Field[];
    setAddDocSignedValue: any;
    previewMode: boolean;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
    const [pages, setPages] = useState<any[]>([]);
    const [values, setValues] = useState<Record<string, FieldValue>>({});
    const [activeField, setActiveField] = useState<Field | null>(null);
    const [inputValue, setInputValue] = useState("");

    const scale = 1.1;

    const handleFieldClick = (field: Field) => {
        if(previewMode) return
        setActiveField(field);
        setInputValue(values[field.id]?.value || "");
    }

    /* ---------------- LOAD PDF ---------------- */
    useEffect(() => {
        let cancelled = false;
        (async () => {
            const pdfjsLib = await import("pdfjs-dist");
            pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
            const pdf = await pdfjsLib.getDocument(signaturePdfUrl ? signaturePdfUrl : originalPdfUrl).promise;

            const loadedPages = [];
            for (let i = 1; i <= pdf.numPages; i++) {
                loadedPages.push(await pdf.getPage(i));
            }

            if (!cancelled) {
                setPages(loadedPages);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [originalPdfUrl, signaturePdfUrl]);

    /* ---------------- RENDER PDF ---------------- */
    useEffect(() => {
        pages.forEach((page, idx) => {
            const canvas = canvasRefs.current[idx];
            if (!canvas) return;

            const viewport = page.getViewport({ scale });
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            const ctx = canvas.getContext("2d")!;
            page.render({ canvasContext: ctx, viewport });
        });
    }, [pages]);

    /* ---------------- UI ---------------- */
    return (
        <div className="flex justify-center bg-gray-100 p-6">
            <div ref={containerRef} className="bg-white p-6 rounded-xl shadow-lg w-full">
                {pages.map((_, pageIndex) => (
                    <div key={pageIndex} className="relative mb-10">
                        {(!signaturePdfUrl && !originalPdfUrl && !canvasRefs.current) ?
                            <div className="flex items-center justify-center">
                                <Loader2 className="animate-spin mr-2" size={40} color="#4D4DFF" />
                            </div>
                        :
                        <canvas ref={el => { (canvasRefs.current[pageIndex] = el) }} />
                        }

                        {!signaturePdfUrl && fields
                            .filter(f => f.pageIndex === pageIndex)
                            .map(field => (
                                <div
                                    key={field.id}
                                    onClick={() => handleFieldClick(field)}
                                    className="absolute border-2 border-blue-500 bg-blue-100/40 cursor-pointer flex items-center justify-center"
                                    style={{
                                        top: field.y,
                                        left: field.x,
                                        width: field.width,
                                        height: field.height,
                                    }}
                                >
                                    {values[field.id]?.value ? (
                                        <span
                                            className={
                                                field.type === "signature"
                                                    ? "proposal-signature-input"
                                                    : "text-sm"
                                            }
                                        >
                                            {values[field.id].value}
                                        </span>
                                    ) : (
                                        <span className="text-xs text-gray-500">
                                            {field.label}
                                        </span>
                                    )}
                                </div>
                            ))}
                    </div>
                ))}
            </div>

            {/* MODAL */}
            {activeField && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
                    <div className="bg-white rounded-xl p-6 w-[320px]">
                        <h3 className="font-semibold mb-2">
                            {activeField.label}
                        </h3>

                        <input
                            autoFocus
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            className={`w-full border px-3 py-2 rounded ${activeField.type === "signature"
                                ? "font-[cursive] text-xl"
                                : ""
                                }`}
                        />

                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                onClick={() => setActiveField(null)}
                                className="px-4 py-2"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    setValues(prev => ({
                                        ...prev,
                                        [activeField.id]: { value: inputValue },
                                    }));
                                    setAddDocSignedValue((prev: any) => ({
                                        ...prev,
                                        [activeField.id]: { value: inputValue },
                                    }));
                                    setActiveField(null);
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded"
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
