"use client";

import React, { useEffect, useState } from "react";
import { apiPost } from "@/app/helper/api";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    Button,
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
    SearchableSelect,
    useToast,
    Dialog,
    DialogHeader,
    DialogContent,
    DialogTitle,
    Separator,
    DialogFooter,
    MultiSelect,
} from "@spmfrontend/ui-components";
import {
    X,
    Trash2,
    Pencil,
    RefreshCcw,
    FileText,
    Download,
    CircleCheck,
    Search,
    SendHorizonal,
} from "lucide-react";
import { Deal, Status, Priority, DrawerTab, Option } from "../Types";
import { statusOptions, notes, activities } from "../MockData";
import StatusBadge from "../list/StatusBadge";

type DealDetailsDrawerProps = {
    open: boolean;
    setOpen: (open: boolean) => void;
    deal: Deal | null;
    onUpdate: (deal: Deal) => void;
    onDelete: (dealId: string) => void;
    onEdit: (deal: Deal) => void;
    activeTab?: DrawerTab;
    proposals: Option<string>[];
};

type MarkAsStatus = "Won" | "Lost";

const statusToApiMap: Record<Status, string> = {
    "New Lead": "NEW_LEAD",
    Prospecting: "PROSPECTING",
    Qualified: "QUALIFIED",
    "Proposal Sent": "PROPOSAL_SENT",
    Negotiating: "NEGOTIATING",
    Won: "WON",
    Lost: "LOST",
};

export default function DealDetailsDrawer({
    open,
    setOpen,
    deal,
    onUpdate,
    onDelete,
    onEdit,
    activeTab,
    proposals,
}: DealDetailsDrawerProps) {
    const toast = useToast();

    const [tab, setTab] = useState<DrawerTab>(activeTab || "contact");
    const [isEditing, setIsEditing] = useState(false);
    const [editedDeal, setEditedDeal] = useState<Deal | null>(null);
    const [isEditingStatus, setIsEditingStatus] = useState(false);
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [isMarkOpen, setIsMarkOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [dealProposals, setDealProposals] = useState<Option<string>[]>([]);
    const [otherDocs, setOtherDocs] = useState<any[]>([]);


    useEffect(() => {
        if (deal) {
            setEditedDeal(deal);
        }
    }, [deal]);

    useEffect(() => {
        if (activeTab) setTab(activeTab);
    }, [activeTab, deal?.id]);


    useEffect(() => {
        if (!deal) return;

        setDealProposals(
            (deal.proposal ?? []).map((p) => ({
                label: p,
                value: p,
            }))
        );

        if ("proposals" in deal) {
            setDealProposals(
                deal.proposal.map((p: any) => ({
                    label: p.proposal_name,
                    value: p.id,
                }))
            );
        }

        setOtherDocs(deal.proposal ?? []);
    }, [deal]);

    useEffect(() => {
        if (!deal?.otherDocs) {
            setOtherDocs([]);
            return;
        }

        setOtherDocs([
            {
                name: deal.otherDocs.originalName,
                size: `${(deal.otherDocs.size / 1024).toFixed(2)} KB`,
                url: deal.otherDocs.url,
                status: "Uploaded",
                uploadedAt: new Date(deal.updatedAt).toLocaleDateString(),
                uploadedBy: deal.uploadedBy,
            },
        ]);
    }, [deal]);


    if (!deal || !editedDeal) return null;

    const markAsOptions: { label: string; value: MarkAsStatus }[] = [
        { label: "Won", value: "Won" },
        { label: "Lost", value: "Lost" },
    ];

    const markAsStatus =
        editedDeal.status === "Won" || editedDeal.status === "Lost"
            ? editedDeal.status
            : null;

    const handleUpdate = (updates: Partial<Deal>) => {
        const updated = { ...editedDeal, ...updates, updatedAt: new Date() };
        setEditedDeal(updated);
        onUpdate(updated);
    };

    const handleDelete = () => {
        onDelete(String(deal.id));
        setIsDeleteOpen(false);
    };

    const handlePriorityChange = (newPriority: Priority) => {
        handleUpdate({ priority: newPriority });
    };

    const handleInputChange = (field: keyof Deal, value: string | number) => {
        setEditedDeal({ ...editedDeal, [field]: value });
    };

    const handleMarkAs = async (value: MarkAsStatus) => {
        const apiStatus = value === "Won" ? "WON" : "LOST";
        try {
            const res = await apiPost<any>("/deal/status", {
                deal_id: String(deal.id),
                status: apiStatus,
            });
            if (!res?.data?.success) {
                throw new Error(res?.data?.message || "Failed to update deal status");
            }
            handleUpdate({ status: value });
            setIsMarkOpen(false);
            toast.push({
                message: value === "Won" ? "Deal marked as Won" : "Deal marked as Lost",
                type: "success",
            });
        } catch (err: any) {
            toast.push({
                message: err?.message || "Failed to update deal status",
                type: "error",
            });
        }
    };

    const handleDownload = (url: string, fileName?: string) => {
        if (!url) return;

        const link = document.createElement("a");
        link.href = url;
        link.download = fileName || "file";
        link.target = "_blank";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Drawer direction="right" open={open} onOpenChange={setOpen}>
            <DrawerContent className="!m-0 sm:!max-w-[600px]">
                <div className="relative bg-[#F6F8FA] h-full rounded-[10px] w-full max-w-[600px]">
                    <DrawerHeader className="px-4 py-0 bg-white border-b border-[#E1E4EA] rounded-t-[10px]">
                        <DrawerTitle>
                            <div className="px-4 py-6 flex justify-between items-center">
                                <span className="text-[16px] font-semibold">Deal Details</span>

                                <Button
                                    variant="secondaryoutline"
                                    size="sm"
                                    onClick={() => setOpen(false)}
                                    className="flex gap-2 rounded-lg"
                                >
                                    <X className="w-4 h-4" />
                                    Close
                                </Button>
                            </div>
                        </DrawerTitle>
                    </DrawerHeader>

                    <div className="p-5 bg-[#F6F8FA] h-[87vh] overflow-auto space-y-4">
                        <div className="bg-white border border-[#E1E4EA] rounded-[12px] p-6 space-y-3">
                            <DetailRow
                                label="Deal Name"
                                value={
                                    isEditing ? (
                                        <input
                                            value={editedDeal.dealName}
                                            onChange={(e) =>
                                                handleInputChange("dealName", e.target.value)
                                            }
                                            onBlur={() =>
                                                handleUpdate({ dealName: editedDeal.dealName })
                                            }
                                            className="border rounded px-2 py-1 w-full"
                                        />
                                    ) : (
                                        editedDeal.dealName
                                    )
                                }
                            />

                            <DetailRow
                                label="Contact Name"
                                value={
                                    <div className="flex items-center gap-2">
                                        <Avatar text={editedDeal.contactName} />
                                        {isEditing ? (
                                            <input
                                                value={editedDeal.contactName}
                                                onChange={(e) =>
                                                    handleInputChange("contactName", e.target.value)
                                                }
                                                onBlur={() =>
                                                    handleUpdate({ contactName: editedDeal.contactName })
                                                }
                                                className="border rounded px-2 py-1 w-full"
                                            />
                                        ) : (
                                            editedDeal.contactName
                                        )}
                                    </div>
                                }
                            />

                            <DetailRow
                                label="Company"
                                value={
                                    <div className="flex items-center gap-2">
                                        {isEditing ? (
                                            <input
                                                value={editedDeal.company ?? ""}
                                                onChange={(e) =>
                                                    handleInputChange("company", e.target.value)
                                                }
                                                onBlur={() =>
                                                    handleUpdate({ company: editedDeal.company })
                                                }
                                                className="border rounded px-2 py-1 w-full"
                                            />
                                        ) : (
                                            editedDeal.company
                                        )}
                                    </div>
                                }
                            />

                            <DetailRow
                                label="Status"
                                value={
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={editedDeal.status} />

                                        {isEditingStatus ? (
                                            <Select
                                                value={editedDeal.status}
                                                open={isStatusOpen}
                                                onOpenChange={setIsStatusOpen}
                                                onValueChange={async (value) => {
                                                    const apiStatus =
                                                        statusToApiMap[value as Status] || value;
                                                    try {
                                                        const res = await apiPost<any>("/deal/status", {
                                                            deal_id: String(deal.id),
                                                            status: apiStatus,
                                                        });
                                                        if (!res?.data?.success) {
                                                            throw new Error(
                                                                res?.data?.message ||
                                                                "Failed to update deal status",
                                                            );
                                                        }
                                                        handleUpdate({ status: value as Status });
                                                        setIsEditingStatus(false);
                                                        setIsStatusOpen(false);
                                                        toast.push({
                                                            message: "Status updated successfully",
                                                            type: "success",
                                                        });
                                                    } catch (err: any) {
                                                        toast.push({
                                                            message:
                                                                err?.message || "Failed to update deal status",
                                                            type: "error",
                                                        });
                                                    }
                                                }}
                                            >
                                                <SelectTrigger className="h-7 px-2 text-[12px]">
                                                    <SelectValue placeholder="Select status" />
                                                </SelectTrigger>

                                                <SelectContent className="border-[#E2E4E9] w-52">
                                                    {statusOptions.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <Button
                                                variant="secondaryoutline"
                                                className="flex items-center text-[#525866] text-[12px] border border-[#E2E4E9] rounded"
                                                onClick={() => {
                                                    setIsEditingStatus(true);
                                                    setIsStatusOpen(true);
                                                }}
                                            >
                                                <RefreshCcw className="mr-2 h-4 w-4  inline-block" />
                                                Change Status
                                            </Button>
                                        )}
                                    </div>
                                }
                            />

                            <DetailRow
                                label="Owner"
                                value={
                                    <div className="flex items-center gap-2">
                                        <Avatar text={editedDeal.owner} />
                                        {isEditing ? (
                                            <input
                                                value={editedDeal.owner}
                                                onChange={(e) =>
                                                    handleInputChange("owner", e.target.value)
                                                }
                                                onBlur={() => handleUpdate({ owner: editedDeal.owner })}
                                                className="border rounded px-2 py-1 w-full"
                                            />
                                        ) : (
                                            editedDeal.owner
                                        )}
                                    </div>
                                }
                            />

                            <DetailRow
                                label="Value"
                                value={
                                    isEditing ? (
                                        <div className="flex items-center gap-1">
                                            <span>$</span>
                                            <input
                                                type="number"
                                                value={editedDeal.value ?? 0}
                                                onChange={(e) =>
                                                    handleInputChange("value", Number(e.target.value))
                                                }
                                                onBlur={() => handleUpdate({ value: editedDeal.value })}
                                                className="border rounded px-2 py-1 w-full"
                                            />
                                        </div>
                                    ) : (
                                        `$${(editedDeal.value ?? 0).toLocaleString()}`
                                    )
                                }
                            />

                            <DetailRow
                                label="Projected Close Date"
                                value={new Date(
                                    editedDeal.projectedCloseDate,
                                ).toLocaleDateString()}
                            />

                            <DetailRow
                                label="Priority"
                                value={
                                    <div className="flex items-center gap-2">
                                        {isEditing ? (
                                            <select
                                                value={editedDeal.priority}
                                                onChange={(e) => {
                                                    handlePriorityChange(e.target.value as Priority);
                                                    setIsEditing(false);
                                                }}
                                                className="border rounded px-2 py-1 text-sm"
                                            >
                                                <option value="Low">Low</option>
                                                <option value="Medium">Medium</option>
                                                <option value="High">High</option>
                                            </select>
                                        ) : (
                                            <PriorityBadge priority={editedDeal.priority} />
                                        )}
                                    </div>
                                }
                            />

                            <div className="flex gap-3 pt-3">
                                {isEditing ? (
                                    <>
                                        <Button
                                            variant="outline"
                                            className="flex gap-2"
                                            onClick={() => {
                                                setEditedDeal(deal);
                                                setIsEditing(false);
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="flex gap-2 bg-[#375DFB] text-white"
                                            onClick={() => setIsEditing(false)}
                                        >
                                            Done Editing
                                        </Button>
                                    </>
                                ) : (
                                    <div className="flex gap-4 items-center w-full">
                                        <Button
                                            variant="outline"
                                            className=" flex flex-1 gap-2 border border-[#DF1C41] text-[#DF1C41] hover:text-red-700 hover:border-red-700 "
                                            onClick={() => setIsDeleteOpen(true)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            Delete
                                        </Button>

                                        <Button
                                            variant="secondaryoutline"
                                            className="flex flex-1 gap-2 font-medium text-[#525866]"
                                            onClick={() => onEdit(deal)}
                                        >
                                            <Pencil className="w-4 h-4" />
                                            Edit Deals
                                        </Button>

                                        <div className="flex flex-1 items-center gap-2">
                                            <SearchableSelect
                                                placeholder="Mark As"
                                                options={markAsOptions}
                                                value={
                                                    editedDeal.status === "Won" ||
                                                        editedDeal.status === "Lost"
                                                        ? editedDeal.status
                                                        : undefined
                                                }
                                                onValueChange={(value) => {
                                                    handleMarkAs(value as MarkAsStatus);
                                                }}
                                                selectClassName={`w-full font-medium hover:border-black hover:text-black ring-0 border-[#E4E5E7] focus:border-black ring-offset-0 ring-offset-transparent focus:ring-1 focus:ring-[#E4E5E7] data-[state=open]:ring-1 data-[state=open]:ring-[#E4E5E7] data-[state=open]:border-[#E4E5E7]
                                                  ${markAsStatus === "Won"
                                                        ? "border-[#2D9F75] focus:border-[#2D9F75] focus:ring-[#2D9F75] text-[#2D9F75]"
                                                        : markAsStatus === "Lost"
                                                            ? "border-[#AF1D38] focus:border-[#AF1D38] focus:ring-[#AF1D38] text-[#AF1D38]"
                                                            : "border-[#E4E5E7] focus:border-black focus:ring-[#E4E5E7] text-black"
                                                    }
                                            `}
                                                showAsDropdown={true}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-white border border-[#E1E4EA] rounded-[12px] py-6 px-8">
                            <div className="flex justify-between items-center gap-2 bg-[#F5F7FA] rounded-lg border-b border-[#EBEEF4] p-2 mb-6">
                                {["contact", "files", "notes", "activity"].map((tabKey) => (
                                    <Button
                                        variant="secondaryoutline"
                                        key={tabKey}
                                        onClick={() => setTab(tabKey as DrawerTab)}
                                        className={`px-10 py-2 rounded-lg text-[14px] font-medium border-transparent hover:bg-white hover:text-black hover:border-transparent
                                    ${tab === tabKey
                                                ? "bg-[white] text-black box-shadow: 0px 2px 4px 0px #0E121B08 "
                                                : "text-[#99A0AE] border-none font-normal"
                                            }`}
                                    >
                                        {tabKey.charAt(0).toUpperCase() + tabKey.slice(1)}
                                    </Button>
                                ))}
                            </div>

                            <div className="px-6 py-8 space-y-3 border border-[#E2E4E9] rounded-lg">
                                {tab === "contact" && (
                                    <>
                                        <DetailRow
                                            label="Contact Name"
                                            value={editedDeal.contactName}
                                        />
                                        <DetailRow label="Email" value={editedDeal.email || "-"} />
                                        <DetailRow
                                            label="Phone Number"
                                            value={editedDeal.phone || "-"}
                                        />
                                    </>
                                )}

                                {tab === "files" && (
                                    <div className="grid grid-cols-1 gap-4">
                                        {proposals.length > 0 || otherDocs.length > 0 ? (
                                            <div className="flex flex-col gap-6 w-full">
                                                <div className="flex flex-col gap-3">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[14px] font-semibold text-[#0A0A0A]">
                                                            Attach Proposals
                                                        </span>

                                                        <MultiSelect
                                                            key={deal.proposal.length}
                                                            selectList={proposals}
                                                            showSearch
                                                            searchPlaceholder="Search proposal"
                                                            listPlaceholder="Attach proposal"
                                                            emptyOptionsMessage="No proposals found"
                                                            selectedValues={[]}
                                                            updatedSelectedValues={(values) => {
                                                                handleUpdate({ proposal: values });
                                                            }}
                                                            className="w-[200px] z-10 h-10 overflow-y-auto"
                                                        />
                                                    </div>

                                                    {dealProposals.length > 0 ? (
                                                        dealProposals.map((p) => (
                                                            <div
                                                                key={p.value}
                                                                className="flex items-center gap-3 w-full border border-[#E2E4E9] rounded-xl px-4 py-3 bg-white"
                                                            >
                                                                <FileText className="h-5 w-5 text-[#525866]" />
                                                                <span className="text-[14px] font-medium text-[#0A0A0A]">
                                                                    {p.label}
                                                                </span>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="text-sm text-[#99A0AE] border border-dashed rounded-xl p-4">
                                                            No proposals attached
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex flex-col gap-3">
                                                    <span className="text-[14px] font-semibold text-[#0A0A0A]">
                                                        Attach Other Docs
                                                    </span>

                                                    {otherDocs.length > 0 ? (
                                                        <div className="border border-[#E2E4E9] rounded-2xl p-4 bg-white flex flex-col gap-4">
                                                            {otherDocs.map((doc) => (
                                                                <div
                                                                    key={doc.url}
                                                                    className="flex flex-col gap-4"
                                                                >
                                                                    <div className="flex justify-between items-center border border-[#E2E4E9] rounded-xl px-4 py-5">
                                                                        <div className="flex items-center gap-3">
                                                                            <img
                                                                                src="/assets/components/PDF-file-format-Icon.svg"
                                                                                alt="pdf"
                                                                            />

                                                                            <div className="flex flex-col">
                                                                                <span className="text-[14px] font-medium">
                                                                                    {doc.name}
                                                                                </span>

                                                                                <div className="flex items-center gap-2 text-[12px]">
                                                                                    <span>{doc.size}</span>
                                                                                    <span className="flex items-center gap-1 text-[#38C793]">
                                                                                        <CircleCheck
                                                                                            fill="#38C793"
                                                                                            stroke="white"
                                                                                            size={18}
                                                                                        />
                                                                                        {doc.status}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        <Button
                                                                            onClick={() => handleDownload(doc.url, doc.name)}
                                                                            variant="secondaryoutline">
                                                                            <Download className="h-4 w-4" />
                                                                            Download
                                                                        </Button>
                                                                    </div>

                                                                    <div className="grid grid-cols-[140px_10px_1fr] gap-y-2 text-[14px]">
                                                                        <span className="text-[#525866]">
                                                                            Uploaded By
                                                                        </span>
                                                                        <span>:</span>
                                                                        <span className="font-medium">
                                                                            {doc.uploadedBy}
                                                                        </span>

                                                                        <span className="text-[#525866]">
                                                                            Uploaded Date
                                                                        </span>
                                                                        <span>:</span>
                                                                        <span className="font-medium">
                                                                            {doc.uploadedAt}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="text-sm text-[#99A0AE] border border-dashed rounded-xl p-4">
                                                            No documents uploaded
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-center py-10 text-[#99A0AE]">
                                                No files attached
                                            </div>
                                        )}
                                    </div>
                                )}

                                {tab === "notes" && (
                                    <div className="flex flex-col gap-4">
                                        <div className="relative">
                                            <Search
                                                size={18}
                                                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#868C98]"
                                            />
                                            <input
                                                placeholder="Search notes...."
                                                className="w-full pl-12 border border-[#E2E4E9] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#E4E5E7]"
                                            />
                                        </div>

                                        {notes.length > 0 ? (
                                            <div className="border border-[#E2E4E9] rounded-xl bg-white max-h-[260px] overflow-y-auto">
                                                {notes.map((note, index) => (
                                                    <div key={note.id} className="px-4 py-4">
                                                        <div className="flex gap-3 items-start">
                                                            {note.avatar ? (
                                                                <img
                                                                    src={note.avatar}
                                                                    className="w-8 h-8 rounded-full"
                                                                    alt={note.author}
                                                                />
                                                            ) : (
                                                                <div className="w-8 h-8 rounded-full bg-[#FFE6CC] flex items-center justify-center text-sm font-semibold text-[#AF6B00]">
                                                                    {note.author.charAt(0)}
                                                                </div>
                                                            )}

                                                            <div className="flex flex-col gap-1 w-full">
                                                                <div className="flex items-center gap-2 text-[14px]">
                                                                    <span className="font-semibold text-[#0A0A0A]">
                                                                        {note.author}
                                                                    </span>
                                                                    <span className="text-[#525866]">•</span>
                                                                    <span className="text-[#525866] text-[12px] font-normal">
                                                                        {note.date} - {note.time}
                                                                    </span>
                                                                </div>

                                                                <p className="text-[14px] text-[#525866] leading-relaxed">
                                                                    {note.message}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {index !== notes.length - 1 && (
                                                            <div className="border-t border-[#EEF0F4] mt-4" />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-10 text-[#99A0AE]">
                                                No notes added
                                            </div>
                                        )}

                                        <div className="flex gap-6 mt-2">
                                            <div className="w-full flex items-center gap-2 border border-[#E2E4E9] rounded-full px-4 py-3 bg-white">
                                                <input
                                                    placeholder="Type notes...."
                                                    className="flex-1 text-sm outline-none"
                                                />
                                            </div>
                                            <Button
                                                variant="primary"
                                                className="w-12 h-12 rounded-full bg-[#375DFB] flex items-center justify-center text-white"
                                            >
                                                <SendHorizonal />
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {tab === "activity" && (
                                    <>
                                        {activities.length > 0 ? (
                                            <div className="relative pl-6 space-y-6">
                                                <div className="absolute left-[14px] top-0 bottom-0 border-l border-dashed border-[#E2E4E9]" />

                                                {activities.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="flex justify-between gap-4"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className="absolute left-1 z-10 w-7 h-7 rounded-full bg-white border border-[#0A0A0A] flex items-center justify-center "></div>
                                                            <div className="ml-6">
                                                                <div className="relative  z-10 w-6 h-6 rounded-full bg-[#dee3f5] border border-[#0A0A0A] flex items-center justify-center">
                                                                    {item.avatar ? (
                                                                        <img
                                                                            src={item.avatar}
                                                                            className="w-6 h-6 rounded-full"
                                                                            alt={item.author}
                                                                        />
                                                                    ) : (
                                                                        <span className="text-xs font-semibold text-[#375DFB]">
                                                                            {item.author
                                                                                ? item.author.charAt(0).toUpperCase()
                                                                                : ""}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="text-[12px]">
                                                                <span className="font-medium text-[#0A0A0A]">
                                                                    {item.author}
                                                                </span>
                                                                {item.action && (
                                                                    <p className="text-[#525866] mt-0.5">
                                                                        {item.action}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <span className="text-[12px] text-[#525866] whitespace-nowrap">
                                                            {item.date}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-10 text-[#99A0AE]">
                                                No recent activity
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </DrawerContent>
            {isDeleteOpen && (
                <Dialog open={isDeleteOpen} onOpenChange={() => setIsDeleteOpen(false)}>
                    <DialogContent
                        isClosable={false}
                        className="w-[380px] rounded-[16px] py-6"
                    >
                        <DialogHeader>
                            <DialogTitle className="font-semibold text-center text-[16px]">
                                <div className="flex flex-col items-center  pb-4">
                                    <Trash2 className="w-12 h-12 p-3 bg-[#FDEDF0] rounded-[16px] text-[#DF1C41]" />
                                </div>
                                Delete Deals?
                            </DialogTitle>
                        </DialogHeader>

                        <p className="text-[14px] text-[#525866] text-center">
                            Are you sure you want to delete this deals? This action cannot be
                            undone.
                        </p>

                        <Separator className="my-2" />

                        <DialogFooter>
                            <Button
                                variant="secondaryoutline"
                                className="w-full"
                                onClick={() => setIsDeleteOpen(false)}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="danger"
                                className="w-full flex items-center gap-2"
                                onClick={() => {
                                    handleDelete();
                                }}
                            >
                                Delete Deals
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </Drawer>
    );
}

const DetailRow = ({
    label,
    value,
}: {
    label: string;
    value: React.ReactNode;
}) => (
    <div className="grid grid-cols-[180px_30px_1fr] items-center text-sm">
        <span className="text-[#525866] text-[14px]">{label}</span>
        <span className="text-[#525866] text-[14px]">:</span>
        <div className="text-[#0A0A0A] text-[14px] font-medium">{value}</div>
    </div>
);

const Avatar = ({ text }: { text?: string }) => (
    <div className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#375DFB] flex items-center justify-center text-xs font-semibold">
        {text?.charAt(0) || "?"}
    </div>
);

const PriorityBadge = ({ priority }: { priority: Priority }) => {
    const priorityColors: Record<Priority, { bg: string; text: string }> = {
        High: { text: "text-[#710E21]", bg: "bg-[#F8C9D2]" },
        Medium: { text: "text-[#6E330C]", bg: "bg-[#FFDAC2]" },
        Low: { text: "text-[#162664]", bg: "bg-[#C2D6FF]" },
    };

    const colors = priorityColors[priority];

    return (
        <span
            className={`px-2 py-1 rounded-md ${colors.bg} ${colors.text} text-[12px] font-medium`}
        >
            • {priority}
        </span>
    );
};
