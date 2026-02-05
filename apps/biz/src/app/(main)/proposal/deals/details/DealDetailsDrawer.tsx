"use client";

import React, { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/app/helper/api";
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
  Spinner,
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
import { statusOptions } from "../MockData";
import StatusBadge from "../list/StatusBadge";

type ApiDeal = {
  id: string;
  deal_name: string;
  deal_status: string;
  deal_value: string;
  deal_owner?: { first_name: string; last_name: string };
  deal_uploaded_by?: { first_name: string; last_name: string };
  company_name?: string | null;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  contact_phone_code?: string;
  proposal_ids?: string[];
  proposals?: { id: string; proposal_name: string; status: string }[];
  priority?: string;
  projected_close_date?: string;
  created_at?: string;
  updated_at?: string;
  uploaded_at?: string;
  uploaded_by?: string;
  other_doc_data?: { originalName: string; size: number; url: string };
  deal_notes?: {
    id: string;
    note_text: string;
    created_at: string;
    note_created_by?: { first_name: string; last_name: string };
  }[];
  deals_activity?: {
    type: string;
    message: string;
    created_at: string;
    created_by?: string;
    created_by_user?: string;
  }[];
  [key: string]: any;
};

function mapApiDealToDeal(apiDeal: ApiDeal): Deal {
  const statusMap: Record<string, string> = {
    NEW_LEAD: "New Lead",
    PROSPECTING: "Prospecting",
    QUALIFIED: "Qualified",
    PROPOSAL_SENT: "Proposal Sent",
    NEGOTIATING: "Negotiating",
    WON: "Won",
    CLOSED_WON: "Won",
    LOST: "Lost",
  };
  const priorityMap: Record<string, string> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
  };
  const ownerName = apiDeal.deal_owner
    ? `${apiDeal.deal_owner.first_name} ${apiDeal.deal_owner.last_name}`.trim()
    : "";
  const uploadedByName = apiDeal.deal_uploaded_by
    ? `${apiDeal.deal_uploaded_by.first_name} ${apiDeal.deal_uploaded_by.last_name}`.trim()
    : apiDeal.uploaded_by || "";
  const clientName = apiDeal.company_name || apiDeal.contact_name || "";
  const proposalNames = apiDeal.proposals?.map((p) => p.proposal_name) || [];
  return {
    id: apiDeal.id,
    dealName: apiDeal.deal_name || "",
    company: apiDeal.company_name || "",
    client: clientName,
    status: (statusMap[apiDeal.deal_status] ||
      apiDeal.deal_status) as Deal["status"],
    value: parseFloat(apiDeal.deal_value) || 0,
    owner: ownerName,
    proposal: proposalNames,
    priority: (priorityMap[apiDeal.priority || ""] ||
      apiDeal.priority) as Deal["priority"],
    contactName: apiDeal.contact_name || "",
    email: apiDeal.contact_email || "",
    phone: apiDeal.contact_phone || "",
    projectedCloseDate: apiDeal.projected_close_date
      ? new Date(apiDeal.projected_close_date)
      : new Date(),
    createdAt: apiDeal.created_at ? new Date(apiDeal.created_at) : new Date(),
    updatedAt: apiDeal.updated_at ? new Date(apiDeal.updated_at) : new Date(),
    otherDocs: apiDeal.other_doc_data
      ? {
          originalName: apiDeal.other_doc_data.originalName,
          size: apiDeal.other_doc_data.size,
          url: apiDeal.other_doc_data.url,
        }
      : null,
    uploadedAt: apiDeal.uploaded_at || "",
    uploadedBy: uploadedByName,
  };
}

type DealDetailsDrawerProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  dealId: string | null;
  onUpdate: (deal: Deal) => void;
  onDelete: (dealId: string) => void;
  onEdit: (deal: Deal) => void;
  onAttachProposals?: (
    dealId: string,
    proposalIds: string[],
    rawDeal?: ApiDeal
  ) => Promise<void>;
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
  dealId,
  onUpdate,
  onDelete,
  onEdit,
  onAttachProposals,
  activeTab,
  proposals,
}: DealDetailsDrawerProps) {
  const toast = useToast();

  const [tab, setTab] = useState<DrawerTab>(activeTab || "contact");
  const [isEditing, setIsEditing] = useState(false);
  const [editedDeal, setEditedDeal] = useState<Deal | null>(null);
  const [attachProposalsLoading, setAttachProposalsLoading] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  // const [isMarkOpen, setIsMarkOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [otherDocs, setOtherDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawDeal, setRawDeal] = useState<ApiDeal | null>(null);
  const [noteText, setNoteText] = useState("");
  const [addNoteLoading, setAddNoteLoading] = useState(false);
  const [noteSearch, setNoteSearch] = useState("");

  const fetchDealDetails = React.useCallback(
    async (silent = false) => {
      if (!dealId) return;
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const res = await apiGet<{ success: boolean; data?: ApiDeal }>(
          `/deal/?deal_id=${dealId}`
        );
        if (!res?.data?.success || !res?.data?.data) {
          throw new Error("Failed to load deal");
        }
        const apiDeal = res.data.data;
        setRawDeal(apiDeal);
        setEditedDeal(mapApiDealToDeal(apiDeal));
      } catch (err: any) {
        if (!silent) {
          setError(err?.message || "Failed to load deal details");
        }
        toast.push({
          message: err?.message || "Failed to load deal details",
          type: "error",
        });
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [dealId, toast]
  );

  useEffect(() => {
    if (open && dealId) {
      fetchDealDetails();
    } else {
      setEditedDeal(null);
      setRawDeal(null);
      setError(null);
    }
  }, [open, dealId, fetchDealDetails]);

  useEffect(() => {
    if (activeTab) setTab(activeTab);
  }, [activeTab, dealId]);

  const selectedProposalIds = rawDeal?.proposal_ids ?? [];
  const dealProposalsDisplay = proposals.filter((p) =>
    selectedProposalIds.includes(p.value)
  );

  const stripHtml = (html: string) => {
    if (!html || typeof html !== "string") return "";
    return html.replace(/<[^>]*>/g, "").trim();
  };

  const dealNotes = (rawDeal?.deal_notes ?? [])
    .map((n) => {
      const created = new Date(n.created_at);
      const author = n.note_created_by
        ? `${n.note_created_by.first_name} ${n.note_created_by.last_name}`.trim()
        : "Unknown";
      const message = stripHtml(n.note_text || "").trim();
      return {
        id: n.id,
        author,
        message,
        date: created.toLocaleDateString("en-US", {
          day: "numeric",
          month: "short",
        }),
        time: created.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      };
    })
    .filter((n) => n.message.length > 0 && (
      noteSearch === "" ||
      n.message.toLowerCase().includes(noteSearch.toLowerCase()) ||
      n.author.toLowerCase().includes(noteSearch.toLowerCase())
    ));

  const dealActivities = [...(rawDeal?.deals_activity ?? [])]
    .sort(
      (a: any, b: any) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .map((a: any, index: number) => {
      const created = new Date(a.created_at);
      const author = a.created_by_user || "U";
      const hasAuthor = !!a.created_by_user;
      return {
        id: `${a.created_by || `activity`}-${index}`,
        author,
        hasAuthor,
        message: a.message,
        date: created.toLocaleDateString("en-US", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      };
    });

  useEffect(() => {
    if (!editedDeal) return;
    if (!editedDeal.otherDocs) {
      setOtherDocs([]);
      return;
    }
    setOtherDocs([
      {
        name: editedDeal.otherDocs.originalName,
        size: `${(editedDeal.otherDocs.size / 1024).toFixed(2)} KB`,
        url: editedDeal.otherDocs.url,
        status: "Uploaded",
        uploadedAt: new Date(editedDeal.updatedAt).toLocaleDateString(),
        uploadedBy: editedDeal.uploadedBy,
      },
    ]);
  }, [editedDeal]);

  const deal = editedDeal;

  if (!open) return null;
  if (loading) {
    return (
      <Drawer direction="right" open={open} onOpenChange={setOpen}>
        <DrawerContent className="!m-0 sm:!max-w-[600px]">
          <DrawerTitle className="sr-only">Loading deal details</DrawerTitle>
          <div className="relative bg-[#F6F8FA] h-full rounded-[10px] w-full max-w-[600px] flex items-center justify-center min-h-[200px]">
            <Spinner className="h-8 w-8 text-[#375DFB]" />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  if (error) {
    return (
      <Drawer direction="right" open={open} onOpenChange={setOpen}>
        <DrawerContent className="!m-0 sm:!max-w-[600px]">
          <DrawerTitle className="sr-only">Deal details error</DrawerTitle>
          <div className="relative bg-[#F6F8FA] h-full rounded-[10px] w-full max-w-[600px] flex flex-col items-center justify-center min-h-[200px] gap-4 p-4">
            <span className="text-[#DF1C41] text-center">{error}</span>
            <Button variant="secondaryoutline" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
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
      // setIsMarkOpen(false);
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

  const handleAddNote = async () => {
    const text = noteText.trim();
    if (!text || !deal?.id) return;
    setAddNoteLoading(true);
    try {
      const res = await apiPost<{ success: boolean }>("/deal/notes", {
        deal_id: String(deal.id),
        note_text: text,
      });
      if (!res?.data?.success) {
        throw new Error((res?.data as any)?.message || "Failed to add note");
      }
      setNoteText("");
      toast.push({
        message: "Note added successfully",
        type: "success",
      });
      await fetchDealDetails(true);
    } catch (err: any) {
      toast.push({
        message: err?.message || "Failed to add note",
        type: "error",
      });
    } finally {
      setAddNoteLoading(false);
    }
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
                                  "Failed to update deal status"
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
                  editedDeal.projectedCloseDate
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
                                                  ${
                                                    markAsStatus === "Won"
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
                                    ${
                                      tab === tabKey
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
                              key={selectedProposalIds.join(",")}
                              selectList={proposals}
                              showSearch
                              searchPlaceholder="Search proposal"
                              listPlaceholder="Attach proposal"
                              emptyOptionsMessage="No proposals found"
                              selectedValues={selectedProposalIds}
                              countLabel="proposals"
                              updatedSelectedValues={async (values) => {
                                if (!onAttachProposals || !deal?.id) return;
                                setAttachProposalsLoading(true);
                                try {
                                  await onAttachProposals(
                                    String(deal.id),
                                    values,
                                    rawDeal ?? undefined
                                  );
                                  toast.push({
                                    message: "Proposal attached successfully",
                                    type: "success",
                                  });
                                  await fetchDealDetails(true);
                                } catch (err: any) {
                                  toast.push({
                                    message:
                                      err?.message ||
                                      "Failed to attach proposal",
                                    type: "error",
                                  });
                                } finally {
                                  setAttachProposalsLoading(false);
                                }
                              }}
                              className="w-[200px] z-10 h-10 overflow-y-auto"
                            />
                          </div>

                          {dealProposalsDisplay.length > 0 ? (
                            dealProposalsDisplay.map((p) => (
                              <div
                                key={p.value}
                                className="flex items-center justify-between gap-3 w-full border border-[#E2E4E9] rounded-xl px-4 py-3 bg-white"
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <FileText className="h-5 w-5 shrink-0 text-[#525866]" />
                                  <span className="text-[14px] font-medium text-[#0A0A0A] truncate">
                                    {p.label}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 shrink-0 p-0 text-[#525866] hover:text-[#DF1C41] hover:bg-[#FDEDF0]"
                                  disabled={attachProposalsLoading}
                                  aria-label={`Remove ${p.label}`}
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    if (!onAttachProposals || !deal?.id) return;
                                    const updatedIds =
                                      selectedProposalIds.filter(
                                        (id) => id !== p.value
                                      );
                                    setAttachProposalsLoading(true);
                                    try {
                                      await onAttachProposals(
                                        String(deal.id),
                                        updatedIds,
                                        rawDeal ?? undefined
                                      );
                                      toast.push({
                                        message:
                                          "Proposal removed successfully",
                                        type: "success",
                                      });
                                      await fetchDealDetails(true);
                                    } catch (err: any) {
                                      toast.push({
                                        message:
                                          err?.message ||
                                          "Failed to remove proposal",
                                        type: "error",
                                      });
                                    } finally {
                                      setAttachProposalsLoading(false);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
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
                                      onClick={() =>
                                        handleDownload(doc.url, doc.name)
                                      }
                                      variant="secondaryoutline"
                                    >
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
                        value={noteSearch}
                        onChange={(e) => setNoteSearch(e.target.value)}
                        placeholder="Search notes...."
                        className="w-full pl-12 border border-[#E2E4E9] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#E4E5E7]"
                      />
                    </div>

                    {dealNotes.length > 0 ? (
                      <div className="border border-[#E2E4E9] rounded-xl bg-white max-h-[260px] overflow-y-auto">
                        {dealNotes.map((note, index) => (
                          <div key={note.id} className="px-4 py-4">
                            <div className="flex gap-3 items-start">
                              <div className="w-8 h-8 rounded-full bg-[#FFE6CC] flex items-center justify-center text-sm font-semibold text-[#AF6B00] shrink-0">
                                {note.author.charAt(0)}
                              </div>

                              <div className="flex flex-col gap-1 w-full min-w-0">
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

                            {index !== dealNotes.length - 1 && (
                              <div className="border-t border-[#EEF0F4] mt-4" />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 text-[#99A0AE]">
                       {noteSearch ? "No matching notes" : "No notes added"}
                      </div>
                    )}

                    <div className="flex gap-6 mt-2">
                      <div className="w-full flex items-center gap-2 border border-[#E2E4E9] rounded-full px-4 py-3 bg-white">
                        <input
                          placeholder="Type notes...."
                          className="flex-1 text-sm outline-none"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              if (noteText.trim() && deal?.id) {
                                handleAddNote();
                              }
                            }
                          }}
                        />
                      </div>
                      <Button
                        variant="primary"
                        className="w-12 h-12 rounded-full bg-[#375DFB] flex items-center justify-center text-white shrink-0 disabled:opacity-50"
                        disabled={!noteText.trim() || addNoteLoading}
                        onClick={() => handleAddNote()}
                      >
                        {addNoteLoading ? (
                          <Spinner className="h-5 w-5 text-white" />
                        ) : (
                          <SendHorizonal />
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {tab === "activity" && (
                  <>
                    {dealActivities.length > 0 ? (
                      <div className="relative pl-6 space-y-6">
                        <div className="absolute left-[14px] top-0 bottom-0 border-l border-dashed border-[#E2E4E9]" />

                        {dealActivities.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="absolute left-[8px] z-10 w-4 h-4 rounded-full bg-white border border-[#0A0A0A] flex items-center justify-center" />
                              <div className="ml-6 shrink-0">
                                <div
                                  className={`relative z-10 w-5 h-5 rounded-full border border-[#0A0A0A] flex items-center justify-center ${
                                    item.hasAuthor
                                      ? "bg-[#dee3f5]"
                                      : "bg-[#E8E8E8]"
                                  }`}
                                >
                                  <span
                                    className={`text-[10px] font-semibold leading-none ${
                                      item.hasAuthor
                                        ? "text-[#375DFB]"
                                        : "text-[#6B7280]"
                                    }`}
                                  >
                                    {item.author.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              </div>
                              <div className="text-[12px] min-w-0 flex-1 py-0.5">
                                {item.message ? (
                                  <p
                                    className="text-[#525866] [&_b]:font-semibold [&_b]:text-[#0A0A0A] leading-snug"
                                    dangerouslySetInnerHTML={{
                                      __html: item.message,
                                    }}
                                  />
                                ) : null}
                              </div>
                            </div>

                            <span className="text-[12px] text-[#525866] whitespace-nowrap shrink-0 py-0.5">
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
