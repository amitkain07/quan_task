"use client";

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import * as pdfjsLib from "pdfjs-dist";
import {
    DndContext,
    useDraggable,
    useDroppable,
    PointerSensor,
    useSensors,
    useSensor,
    DragEndEvent,
    DragMoveEvent,
    DragStartEvent,
    DragOverlay,
    closestCenter,
} from "@dnd-kit/core";
import { restrictToWindowEdges, snapCenterToCursor } from "@dnd-kit/modifiers";
import { PDFDocument, rgb, StandardFonts, TextAlignment } from "pdf-lib";
import { RiUploadCloud2Line, RiDeleteBinFill, RiLoader2Fill, RiDeleteBinLine } from "react-icons/ri";
import { IoIosCheckmarkCircle } from "react-icons/io";
import { AiFillSignature } from "react-icons/ai";
import { BsCalendarDateFill } from "react-icons/bs";
import { FaUser } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { BsBuildingsFill } from "react-icons/bs";
import { BsBriefcaseFill } from "react-icons/bs";
import { Button, Dialog, DialogContent, DialogFooter, DialogTitle, DialogTrigger, useToast } from "@spmfrontend/ui-components";
import Cookies from "js-cookie";
import { useRouter, useSearchParams } from "next/navigation";
import { apiGet } from "@/app/helper/api";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";

const FIELD_TYPES = [
    { type: "signature", label: "Signature", Icon: AiFillSignature },
    { type: "date", label: "Date Signed", Icon: BsCalendarDateFill },
    { type: "name", label: "Name", Icon: FaUser },
    { type: "email", label: "Email", Icon: MdEmail },
    { type: "company", label: "Company", Icon: BsBuildingsFill },
    { type: "title", label: "Job Title", Icon: BsBriefcaseFill },
] as const;

type UploadState = "empty" | "uploading" | "uploaded";

interface PlacedField {
    id: string;
    type: string;
    label: string;
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
}

interface DocumentItem {
    id: string;
    url: string;
    original_pdf_url: string;
    compiled_pdf_url: string;
    name: string;
    size: number;
    pages: any[];
    fields: PlacedField[];
}

export type AdditionalDocStepRef = {
  onNext: () => void;
};

type Step = "General" | "Introduction" | "Services" | "Add. Docs." | "Terms & Sign" | "Next Step" | "Theme" | "Notification";

interface AdditionalDocStepProps {
    setCurrentStep: React.Dispatch<React.SetStateAction<Step>>;
    setAdditionalDocLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const AdditionalDocStep = forwardRef<AdditionalDocStepRef, AdditionalDocStepProps>((props, ref) => {
    const toast = useToast();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { setCurrentStep, setAdditionalDocLoading } = props;
    const [uploadState, setUploadState] = useState<UploadState>("empty");
    const [pdfFileName, setPdfFileName] = useState<string>("");
    const [pdfFileURL, setPdfFileURL] = useState<string | null>(null);
    const [pdfPages, setPdfPages] = useState<any[]>([]);
    const [fileSize, setFileSize] = useState<number>(0);
    const [visualProgress, setVisualProgress] = useState(0);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [activeDocId, setActiveDocId] = useState<string | null>(null);
    const [activeId, setActiveId] = useState<string | null>(null);

    const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
    const pdfContainerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const pageViewports = useRef<any[]>([]);
    const renderTasksRef = useRef<any[]>([]);

    const scale = 1.1;

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 10 } })
    );

    const activeDocument = documents.find(d => d.id === activeDocId);
    const fields = activeDocument?.fields ?? [];

    useEffect(() => {
        if (!activeDocument) return;
        setPdfFileURL(activeDocument.url);
        setPdfPages(activeDocument.pages);
        setPdfFileName(activeDocument.name);
        setFileSize(activeDocument.size);
    }, [activeDocId]);

    useEffect(() => {
        pdfPages.forEach((page, index) => {
            const canvas = canvasRefs.current[index];
            if (!canvas) return;

            const viewport = page.getViewport({ scale });
            pageViewports.current[index] = viewport;

            const context = canvas.getContext("2d");
            if (!context) return;

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            if (renderTasksRef.current[index]) {
                try {
                    renderTasksRef.current[index].cancel();
                } catch {}
            }
            const renderTask = page.render({
                canvasContext: context,
                viewport,
            });
            renderTasksRef.current[index] = renderTask;

            renderTask.promise.catch((err: any) => {
                if (err?.name !== "RenderingCancelledException") {
                    console.error("PDF render error:", err);
                }
            });
        });
        return () => {
            renderTasksRef.current.forEach(task => {
            try {
                task?.cancel();
            } catch {}
            });
        };
    }, [pdfPages]);

    useEffect(() => {
      fetchProposalData();
    }, [router])

    const fetchProposalData = async () => {
        try {
            const res = await apiGet<any>(
                `/proposal?proposal_id=${searchParams.get("proposalId")}`
            );
            if (!res.data.success) {
                setDocuments([]);
                return;
            }
    
            const additionDocs = res.data.data.addition_doc_urls || [];
            const hydratedDocs: DocumentItem[] = [];

            for (const doc of additionDocs) {
                const pdf = await pdfjsLib.getDocument(doc.original_pdf_url).promise;

                const pages: any[] = [];
                for (let i = 1; i <= pdf.numPages; i++) {
                    pages.push(await pdf.getPage(i));
                }

                hydratedDocs.push({
                    id: `doc_${doc.originalName}_${Date.now()}`,
                    url: doc.original_pdf_url,
                    original_pdf_url: doc.original_pdf_url,
                    compiled_pdf_url: doc.compiled_pdf_url,
                    name: doc.originalName,
                    size: doc.size,
                    pages,
                    fields: doc.fields ?? []
                });
            }

            setDocuments(hydratedDocs);
            setActiveDocId(hydratedDocs[0]?.id ?? null);
            setUploadState(hydratedDocs.length ? "uploaded" : "empty");
        } catch (error) {
            console.error(error);
            setDocuments([]);
            toast.push({ message: "Failed to fetch proposal", type: "error" });
        }
    }

    const handleNextFromParent = async () => {
        setAdditionalDocLoading(true);
        const originalFiles: File[] = [];
        const compiledFiles: File[] = [];
        const token = Cookies.get("__session");
        if(documents.length) {
            for (const doc of documents) {
                const originalBytes = await fetch(doc.url).then(res => res.arrayBuffer());
                originalFiles.push(
                    new File(
                    [new Uint8Array(originalBytes)],
                    doc.name,
                    { type: "application/pdf" }
                    )
                );
    
                const compiledBytes = await generateUpdatedPdfBytes(doc); 
                compiledFiles.push(
                    new File(
                    [new Uint8Array(compiledBytes)],
                    doc.name.replace(".pdf", "-updated.pdf"),
                    { type: "application/pdf" }
                    )
                );
            }
        }

        const originalFormData = new FormData();
        originalFiles.forEach(f => originalFormData.append("files", f));
        const originalUploadRes = documents?.length ? await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/common/upload/files`, {
            method: "POST",
            body: originalFormData,
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => res.json()) : { success: true };

        if (!originalUploadRes.success) {
            throw new Error(originalUploadRes.message);
        }

        const compiledFormData = new FormData();
        compiledFiles.forEach(f => compiledFormData.append("files", f));
        const compiledUploadRes = documents?.length ? await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/common/upload/files`, {
            method: "POST",
            body: compiledFormData,
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => res.json()) : { success: true };

        if (!compiledUploadRes.success) {
            throw new Error(compiledUploadRes.message);
        }

        const documentsMeta = documents?.length ? documents.map(doc => ({
            originalName: doc.name,
            size: doc.size,
            pages: doc.pages.length,
            fields: doc.fields.map(f => ({
                id: f.id,
                type: f.type,
                label: f.label,
                pageIndex: f.pageIndex,
                x: f.x,
                y: f.y,
                width: f.width,
                height: f.height,
            })),
        })) : [];
        const additionDocsPayload = documentsMeta?.length ? documentsMeta.map((meta: any, index: any) => ({
            original_pdf_url: originalUploadRes.files[index].url,
            compiled_pdf_url: compiledUploadRes.files[index].url,
            size: meta.size,
            pages: meta.pages,
            fields: meta.fields,
            originalName: meta.originalName
        })) : [];
        const proposal_id = searchParams.get("proposalId");
        const payload = {
            proposal_id,
            addition_doc_urls: additionDocsPayload ?? [],
            current_step: "Add. Docs."
        }
        const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/proposal`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload)
        }).then(res => res.json());
        if(res.success) {
            setAdditionalDocLoading(false);
            setCurrentStep("Terms & Sign");
            const params = new URLSearchParams(searchParams.toString());
            params.set("step", 'Terms & Sign');
            router.replace(`?${params.toString()}`, { scroll: false });
            toast.push({ message: res.message, type: "success" });
        } else {
            setAdditionalDocLoading(false);
            toast.push({ message: Array.isArray(res.message) ? res.message[0] : res.message, type: "error" });
        }
    };

    useImperativeHandle(ref, () => ({
        onNext() {
            handleNextFromParent();
        },
    }));

    async function generateUpdatedPdfBytes(doc: DocumentItem) {
        if (!doc.original_pdf_url) {
            toast.push({ message: "Original PDF URL is required", type: "error" });
        }
        const existingPdfBytes = await fetch(doc.original_pdf_url).then(res => res.arrayBuffer());
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        const form = pdfDoc.getForm();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

        doc.fields.forEach((field, index) => {
            const page = pdfDoc.getPage(field.pageIndex);
            const fieldName = `${field.type}_${index}`;

            const { pdfX, pdfY, scale } = canvasToPdfCoords(field);

            const placeholder = field.label;

            const pdfField = form.createTextField(fieldName);
            pdfField.enableMultiline();

            pdfField.addToPage(page, {
                x: pdfX,
                y: pdfY,
                width: 120 / scale,
                height: 60 / scale,
                textColor: rgb(0.55, 0.55, 0.55),
                backgroundColor: rgb(1, 1, 1),
                borderColor: rgb(0.2, 0.2, 0.2),
                borderWidth: 1,
                font: font,
            });

            pdfField.setText(placeholder);
            pdfField.setFontSize(12);
            pdfField.setAlignment(TextAlignment.Left);
            pdfField.updateAppearances(font);
        });

        return pdfDoc.save();
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        e.target.value = "";

        for (const file of files) {
            if (!file.name.toLowerCase().endsWith(".pdf")) continue;

            const id = `doc_${Date.now()}_${Math.random()}`;
            const url = URL.createObjectURL(file);

            setUploadState("uploading");
            setVisualProgress(0);

            const pdf = await pdfjsLib.getDocument(url).promise;
            const pages: any = [];
            for (let i = 1; i <= pdf.numPages; i++) {
                pages.push(await pdf.getPage(i));
            }

            setDocuments(prev => [
                ...prev,
                { id, url, name: file.name, original_pdf_url: url, compiled_pdf_url: "", size: file.size, pages, fields: [] },
            ]);

            setActiveDocId(id);
            setUploadState("uploaded");
            break;
        }
    };

    const getPdfDropPosition = (x: number, y: number) => {
        for (let i = 0; i < canvasRefs.current.length; i++) {
            const canvas = canvasRefs.current[i];
            if (!canvas) continue;
            const r = canvas.getBoundingClientRect();
            if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
                return { pageIndex: i, x: x - r.left, y: y - r.top };
            }
        }
        return null;
    };

    function canvasToPdfCoords(field: any) {
        const viewport = pageViewports.current[field.pageIndex];
        const scale = viewport.scale;


        const pdfX = field.x / scale;
        const pdfY = (viewport.height - field.y - 40) / scale;

        return { pdfX, pdfY, scale };
    }

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragMove = (event: DragMoveEvent) => {
        if (event.active.data.current?.isNew) return;

        const initial: any = event.active.rect.current.initial;
        const pointerX = initial.left + event.delta.x;
        const pointerY = initial.top + event.delta.y;

        const coords = getPdfDropPosition(pointerX, pointerY);
        if (!coords) return;

        setDocuments(prev =>
            prev.map(doc =>
                doc.id === activeDocId
                    ? {
                        ...doc,
                        fields: doc.fields.map(f =>
                            f.id === event.active.id ? { ...f, ...coords } : f
                        ),
                    }
                    : doc
            )
        );
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active }: any = event;
        const isNew = active.data.current?.isNew;

        const initial: any = event.active.rect.current.initial;
        const pointerX = initial.left + event.delta.x;
        const pointerY = initial.top + event.delta.y;

        const coords = getPdfDropPosition(pointerX, pointerY);
        if (!coords) {
            setActiveId(null);
            return;
        }

        if (isNew) {
            const newField: PlacedField = {
                id: `fld_${Date.now()}`,
                type: active.data.current.type,
                label: active.data.current.label,
                pageIndex: coords.pageIndex,
                x: coords.x - 60,
                y: coords.y - 31,
                width: 120,
                height: 62
            };
            setDocuments(prev =>
                prev.map(doc =>
                    doc.id === activeDocId
                        ? { ...doc, fields: [...doc.fields, newField] }
                        : doc
                )
            )
        }

        setActiveId(null);
    };

    async function downloadUpdatedPdf(pdfUrl: string, fields: PlacedField[]) {
        const existingPdfBytes = await fetch(pdfUrl).then(res => res.arrayBuffer());
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        const form = pdfDoc.getForm();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

        fields.forEach((field, index) => {
            const page = pdfDoc.getPage(field.pageIndex);
            const fieldName = `${field.type}_${index}`;

            const { pdfX, pdfY, scale } = canvasToPdfCoords(field);

            const placeholder = field.label;

            const pdfField = form.createTextField(fieldName);
            pdfField.enableMultiline();

            pdfField.addToPage(page, {
                x: pdfX,
                y: pdfY,
                width: 120 / scale,
                height: 60 / scale,
                textColor: rgb(0.55, 0.55, 0.55),
                backgroundColor: rgb(1, 1, 1),
                borderColor: rgb(0.2, 0.2, 0.2),
                borderWidth: 1,
                font: font,
            });

            pdfField.setText(placeholder);
            pdfField.setFontSize(12);
            pdfField.setAlignment(TextAlignment.Left);
            pdfField.updateAppearances(font);
        });

        const updatedPdfBytes = await pdfDoc.save();
        const url = URL.createObjectURL(new Blob([updatedPdfBytes as any], { type: "application/pdf" }));

        const a = document.createElement("a");
        a.href = url;
        a.download = "Updated-Document.pdf";
        a.click();

        URL.revokeObjectURL(url);
    }

    const removeField = (id: string) => {
        setDocuments(prev =>
            prev.map(doc =>
                doc.id === activeDocId
                    ? { ...doc, fields: doc.fields.filter(f => f.id !== id) }
                    : doc
            )
        );
    };

    const deleteDocument = (docId: string) => {
        setDocuments(prev => {
            const remaining = prev.filter(d => d.id !== docId);

            if (docId === activeDocId) {
                if (remaining.length > 0) {
                    setActiveDocId(remaining[0].id);
                } else {
                    setActiveDocId(null);
                    setUploadState("empty");
                    setPdfFileURL(null);
                    setPdfPages([]);
                }
            }

            return remaining;
        });
        setOpenDeleteDialog(false);
    };

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    const activeField = activeId
        ? fields.find((f) => f.id === activeId) ||
        FIELD_TYPES.find((t) => t.type === activeId)
        : null;

    return (
        <>
            <Dialog open={openDeleteDialog}>
                <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
                    <DialogTitle></DialogTitle>
                    <div className="flex flex-col items-center gap-2 px-6 pt-6">
                        <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
                            <RiDeleteBinFill size={20} fill="#DF1C41" />
                        </div>
                        <h3 className="text-base font-[600] text-center">Remove File?</h3>
                    </div>
                    <div className="flex flex-col items-center px-6">
                        <span className="text-[12px] text-[#525866]">{`Are you sure you want to remove ${activeDocument?.name ? `"${activeDocument.name}"` : 'this file'}?`}</span>
                    </div>
                    <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
                        <DialogTrigger asChild>
                            <Button variant="secondaryoutline" className="w-full" onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                        </DialogTrigger>
                        <DialogTrigger asChild>
                            <Button variant="danger" className="w-full" onClick={() => deleteDocument(activeDocId!)}>Remove</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[
                    snapCenterToCursor,
                    restrictToWindowEdges,
                ]}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
            >
                <div className={`flex gap-4 bg-[#F2F3F9] mx-auto h-[78vh] m-3 rounded-[24px] p-4 ${uploadState === "uploaded" ? "w-[85rem]" : "w-[65rem]"}`}>

                    {/* LEFT SIDEBAR */}
                    <LeftSidebar
                        uploadState={uploadState}
                        visualProgress={visualProgress}
                        fileSize={fileSize}
                        pdfFileName={pdfFileName}
                        handleFileChange={handleFileChange}
                        downloadUpdatedPdf={downloadUpdatedPdf}
                        FIELD_TYPES={FIELD_TYPES}
                        pdfFileURL={pdfFileURL}
                        fields={fields}
                        fileInputRef={fileInputRef}
                        handleBrowseClick={handleBrowseClick}
                        documents={documents}
                        setOpenDeleteDialog={setOpenDeleteDialog}
                        setActiveDocId={setActiveDocId}
                    />

                    {/* PDF AREA */}
                    <div
                        ref={pdfContainerRef}
                        className={`${uploadState === "uploaded" ? "w-[65%] p-6" : "w-0"} 
            bg-white rounded-[20px] overflow-auto h-[74vh] relative shadow-sm`}
                    >
                        {!pdfFileURL ? (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                <p className="text-xl">Upload a PDF to start adding form fields</p>
                            </div>
                        ) : (
                            <>
                                {pdfPages.map((_, idx) => (
                                    <div key={idx} className="relative mb-12 shadow-xl border border-[#E2E4E9] rounded-xl">
                                        <div className="p-4 border-b border-b-[#E2E4E9] border-t-[6px] border-t-[#4D4DFF] rounded-t-xl mb-4 flex items-center gap-3">
                                            <div>
                                                <img src="/assets/components/pdf_format.svg" alt="PDF Icon" className="w-10 h-10" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium">{pdfFileName}</p>
                                                <p className="text-sm text-gray-500 flex gap-3">
                                                    {(fileSize / 1024).toFixed(1)} KB
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => setOpenDeleteDialog(true)}
                                                className="text-gray-500 hover:text-red-600 text-xl"
                                            >
                                                <RiDeleteBinLine size={20} />
                                            </button>
                                        </div>
                                        <div className="p-4">
                                            <canvas
                                                ref={(el) => { canvasRefs.current[idx] = el; }}
                                                className="block pointer-events-none border border-[#E2E4E9]"
                                            />
                                        </div>
                                    </div>
                                ))}

                                <DropArea />

                                {fields.map((field) => (
                                    <PlacedField
                                        key={field.id}
                                        field={field}
                                        removeField={removeField}
                                        pdfContainerRef={pdfContainerRef}
                                        canvasRefs={canvasRefs}
                                        openDeleteDialog={openDeleteDialog}
                                    />
                                ))}
                                <DragOverlay dropAnimation={null}>
                                    {activeField ? (() => {
                                        const ActiveIcon = FIELD_TYPES.find(f => f.type === activeField.type)?.Icon;

                                        return (
                                            <div className="bg-[#EBF1FF] border border-[#4646E6] shadow-md rounded-xl p-4 w-[120px] flex flex-col items-center justify-center cursor-grabbing">
                                                <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2 bg-[#C2D6FF]">
                                                    {ActiveIcon && <ActiveIcon size={22} fill="#375DFB" />}
                                                </div>

                                                <p className="text-sm">{activeField.label}</p>
                                            </div>
                                        );
                                    })() : null}
                                </DragOverlay>
                            </>
                        )}
                    </div>
                </div>
            </DndContext>
        </>
    );
});
export default AdditionalDocStep;

function DraggableFieldType({ type, label, Icon }: { type: string; label: string; Icon: any }) {
    const { attributes, listeners, setNodeRef } = useDraggable({
        id: type,
        data: { type, label, Icon, isNew: true },
    });

    return (
        <div
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            className="bg-white border border-[#EAEEF1] rounded-lg p-4 text-center cursor-grab hover:shadow-md transition touch-action-none select-none"
        >
            <div className="text-2xl mb-2 flex items-center justify-center">
                <div className="rounded-full border border-[#EAEEF1] w-10 h-10 flex items-center justify-center">
                    {Icon && <Icon size={18} fill="#868C98" />}
                </div>
            </div>
            <p className="text-sm font-medium">{label}</p>
        </div>
    );
}

function PlacedField({
    field,
    removeField,
    pdfContainerRef,
    canvasRefs,
    openDeleteDialog
}: {
    field: PlacedField;
    removeField: (id: string) => void;
    pdfContainerRef: any;
    canvasRefs: any;
    openDeleteDialog: boolean
}) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: field.id,
        data: { ...field, isNew: false },
    });

    const canvas = canvasRefs.current[field.pageIndex];
    const containerRect = pdfContainerRef.current?.getBoundingClientRect();
    const canvasRect = canvas?.getBoundingClientRect();

    let top = 0;
    let left = 0;

    const container = pdfContainerRef.current;

    if (canvasRect && containerRect && container) {
        const scrollY = container.scrollTop;
        const scrollX = container.scrollLeft;

        top = (canvasRect.top - containerRect.top) + scrollY + field.y;
        left = (canvasRect.left - containerRect.left) + scrollX + field.x;
    }

    const ActiveIcon = FIELD_TYPES.find(f => f.type === field.type)?.Icon;

    return (
        <div
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            style={{
                opacity: isDragging ? 0 : 1,
                position: "absolute",
                top,
                left,
                zIndex: openDeleteDialog ? 9 : isDragging ? 999999 : 9999,
                transform: "none",
            }}
            className="group relative h-22 bg-[#EBF1FF] border border-[#4646E6] shadow-md rounded-xl p-4 w-[120px] flex flex-col gap-2 items-center justify-center cursor-grab select-none pointer-events-auto"
        >
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    removeField(field.id);
                }}
                className="
                    absolute -top-14 left-1/2 -translate-x-1/2
                    bg-white shadow-xl rounded-xl p-3
                    opacity-0 scale-90
                    group-hover:opacity-100 group-hover:scale-100
                    transition-all duration-150 ease-out
                    z-[999]
                "
            >
                <RiDeleteBinLine size={22} className="text-red-500" />
            </button>
            <div
                className="
                    absolute -top-[22px] left-1/2 -translate-x-1/2
                    w-0 h-0 
                    border-l-6 border-r-6 border-t-6
                    border-l-transparent border-r-transparent border-t-white
                    opacity-0 group-hover:opacity-100
                    transition-all duration-150 ease-out
                    z-[998]
                "
            ></div>


            <div className="w-10 h-10 rounded-full bg-[#C2D6FF] flex items-center justify-center">
                {ActiveIcon && <ActiveIcon size={18} fill="#375DFB" />}
            </div>
            <p className="text-sm">{field.label}</p>
        </div>
    );
}

function DropArea() {
    const { setNodeRef } = useDroppable({ id: "pdf-zone" });
    return (
        <div
            ref={setNodeRef}
            className="absolute inset-0"
            style={{ pointerEvents: "none" }}
        />
    );
}

function LeftSidebar({
    uploadState,
    visualProgress,
    pdfFileName,
    handleFileChange,
    FIELD_TYPES,
    downloadUpdatedPdf,
    pdfFileURL,
    fields,
    fileInputRef,
    handleBrowseClick,
    fileSize,
    documents,
    setActiveDocId,
    setOpenDeleteDialog
}: any) {
    return (
        <div className={`bg-white h-full overflow-auto rounded-[20px] p-6 ${uploadState === "uploaded" ? 'w-[35%]' : 'w-full'}`}>
            <h2 className="text-lg font-semibold mb-3">Additional Documents</h2>
            <p className="text-gray-600 mb-3 text-sm">Additional Information & Signature Preparation</p>

            <p className="mb-2 font-[500] border-t border-[#E2E4E9] pt-5">Upload additional document</p>
            <div className="bg-white rounded-xl relative">

                {/* EMPTY */}
                <div className="border border-dashed mb-6 mt-4 p-4 rounded-xl border-[#CDD0D5] text-center">
                    <div className="mb-4 flex justify-center">
                        <RiUploadCloud2Line size={20} />
                    </div>
                    <p className="text-md mb-2">Drag & Drop files here</p>
                    <p className="text-sm text-gray-500 mb-6">Attach a PDF, max file size 15MB.</p>
                    <label className="inline-block">
                        <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
                        <Button onClick={handleBrowseClick} variant="outline" className="mt-4">Browse File</Button>
                    </label>
                </div>

                {/* UPLOADING */}
                {uploadState === "uploading" && (
                    <div className="space-y-4 border border-[#E2E4E9] p-4 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div>
                                <img src="/assets/components/pdf_format.svg" alt="PDF Icon" className="w-12 h-12" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium">{pdfFileName}</p>
                                <p className="text-sm text-gray-500 flex gap-3">
                                    {((visualProgress / 100) * (fileSize / 1024)).toFixed(1)} KB of {(fileSize / 1024).toFixed(1)} KB •
                                    <span className="flex items-center gap-2 text-sm">
                                        <RiLoader2Fill className="animate-spin" fill="#375DFB" /> Uploading...
                                    </span>
                                </p>
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{ width: `${visualProgress}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* UPLOADED */}
                {uploadState === "uploaded" && (
                    <>
                        {documents.map((doc: any) => (
                            <div key={doc.id} role="button" onClick={() => setActiveDocId(doc.id)} className="flex items-center justify-between mb-6 p-4 rounded-xl border border-[#E2E4E9]">

                                <div className="flex items-center gap-4">
                                    <img
                                        src={`/assets/components/pdf_format.svg`}
                                        alt="PDF Icon"
                                        className="w-8 h-8"
                                    />
                                    <div className="flex flex-col">
                                        <span
                                            className="font-medium text-sm truncate max-w-64"
                                            title={doc.name}
                                        >
                                            {doc.name}
                                        </span>

                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <span className="text-xs">{(doc.size / 1024).toFixed(1)} KB</span>
                                            <span className="w-1 h-1 rounded-full bg-gray-400 inline-block text-xs"></span>
                                            <IoIosCheckmarkCircle size={12} className="text-green-500" />
                                            <span className="text-gray-700 text-xs">Completed</span>
                                        </div>
                                    </div>
                                </div>

                                {/* DELETE BUTTON */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenDeleteDialog(true);
                                    }}
                                    className="text-gray-500 hover:text-red-600 text-xl"
                                >
                                    <RiDeleteBinLine size={16} />
                                </button>

                            </div>
                        ))}
                        <p className="font-medium mb-3">Input fields</p>
                        <div className="grid grid-cols-3 gap-4">
                            {FIELD_TYPES.map((f: any) => (
                                <DraggableFieldType key={f.type} type={f.type} label={f.label} Icon={f.Icon} />
                            ))}
                        </div>
                        <button
                            onClick={() => downloadUpdatedPdf(pdfFileURL!, fields)}
                            className="mt-4 px-5 py-2 rounded bg-blue-600 text-white"
                        >
                            Download Updated PDF
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}