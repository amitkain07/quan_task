"use client";

import React, { memo } from "react";
import {
  Button,
  CustomCalender,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Input,
  Label,
  MultiSelect,
  SearchableSelect,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@spmfrontend/ui-components";
import { CheckCircle2, Dot, Loader2, Trash2, X } from "lucide-react";
import type { Option, Priority, Status, UploadStatus } from "../Types";
import type { DealForm } from "../Types";
import { PhoneNumberCodeInput } from "@/app/(main)/common/PhoneInputComponent";
import StatusBadge from "../list/StatusBadge";
import Editor from "@/app/(main)/common/LexicalEditor";

export type AddDealDrawerProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  loading?: boolean;
  onCancel: () => void;
  onSave: () => void;
  mode?: "add" | "edit";
  drawerView: string;
  setDrawerView: React.Dispatch<React.SetStateAction<string>>;
  dealForm: DealForm;
  setDealForm: React.Dispatch<React.SetStateAction<DealForm>>;
  clientOptions: Option[];
  clientMap?: Record<
    string,
    { client_name: string; client_contacts?: any[]; company_information?: any }
  >;
  ownerOptions: Option[];
  statusOptions: Option<Status>[];
  priorityOptions: Option<Priority>[];
  proposals: Option<string>[];
  calendarOpen: boolean;
  setCalendarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  uploadStatus: UploadStatus;
  setUploadStatus: React.Dispatch<React.SetStateAction<UploadStatus>>;
  uploadProgress: number;
  setUploadProgress: React.Dispatch<React.SetStateAction<number>>;
};

const priorityHint: Record<Priority, string> = {
  Low: "Early-stage or low-value lead",
  Medium: "Engaged lead with potential",
  High: "Serious buyer or large opportunity",
};

const AddDealDrawer: React.FC<AddDealDrawerProps> = ({
  open,
  setOpen,
  loading = false,
  onCancel,
  onSave,
  mode = "add",
  drawerView,
  setDrawerView,
  dealForm,
  setDealForm,
  clientOptions,
  clientMap = {},
  ownerOptions,
  statusOptions,
  priorityOptions,
  proposals,
  calendarOpen,
  setCalendarOpen,
  uploadStatus,
  setUploadStatus,
  uploadProgress,
  setUploadProgress,
}) => {
  const drawerBodyRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (open) {
      setTimeout(() => {
        drawerBodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
      }, 50);
    }
  }, [open]);

  React.useEffect(() => {
    if (drawerView !== "Saved_Client" || !dealForm.clientId) return;
    const client = clientMap[dealForm.clientId];
    if (!client) return;
    const contacts = Array.isArray(client.client_contacts)
      ? client.client_contacts
      : [];
    const primary = contacts.find((c: any) => c?.is_primary) ?? contacts[0];
    if (primary) {
      setDealForm((p) => ({
        ...p,
        contactName: primary.contact_name ?? p.contactName,
        company: client.client_name ?? p.company,
        email: primary.contact_email ?? p.email,
        phone: primary.phone ?? p.phone,
        contactCountryCode: primary.phone_code ?? p.contactCountryCode,
      }));
    } else if (client.client_name) {
      setDealForm((p) => ({ ...p, company: client.client_name }));
    }
  }, [drawerView, dealForm.clientId, clientMap]);

  const formatFileSize = (bytes: number) => {
    if (!bytes) return "0 KB";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(0)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  const fileType = dealForm.attachDocs?.type || "";
  const isPdf = fileType.includes("pdf");
  const isDoc =
    fileType.includes("msword") ||
    fileType.includes("officedocument.wordprocessingml");
  const isImage = fileType.startsWith("image/");

  return (
    <Drawer direction="right" open={open} onOpenChange={setOpen}>
      <DrawerContent>
        <div className="relative bg-[#F6F8FA] h-full rounded-[10px]">
          <DrawerHeader className="p-0 bg-white rounded-t-[10px]">
            <DrawerTitle>
              <div className="px-4 py-3 flex justify-between items-center border-b border-[#E1E4EA]">
                <span className="text-[16px] font-semibold">
                  {mode === "edit" ? "Edit Deal" : "Add New Deal"}
                </span>

                <div className="flex gap-2 items-center">
                  <Button
                    disabled={loading}
                    variant="secondaryoutline"
                    onClick={() => {
                      onCancel();
                      setOpen(false);
                    }}
                  >
                    Cancel
                  </Button>

                  <Button
                    disabled={loading}
                    variant="primary"
                    onClick={() => onSave()}
                  >
                    {loading && <Loader2 className="animate-spin" />}
                    Save
                  </Button>
                </div>
              </div>
            </DrawerTitle>
          </DrawerHeader>

          <div
            ref={drawerBodyRef}
            className="p-4 bg-[#F6F8FA] h-[87vh] overflow-auto space-y-4"
          >
            <div className="p-4 bg-white border border-[#E1E4EA] rounded-[10px]">
              <h1 className="font-semibold border-b border-[#EBEEF4] pb-4 pt-1 text-[16px] mb-4">
                Contact
              </h1>

              <div className="flex w-full sm:w-auto mb-4">
                <Button
                  onClick={() => setDrawerView("New_Client")}
                  variant="outline"
                  className={`w-1/2 sm:w-auto rounded-l-xl rounded-r-none justify-center border-[#E2E4E9]
                                     ${
                                       drawerView === "New_Client"
                                         ? "bg-white text-[#0A0A0A] border-[#E5E5E5] shadow-[0px_1px_2px_0px_#5258660F]"
                                         : "bg-[#F2F3F9] text-[#525866] hover:bg-white hover:border-[#375DFB] hover:text-[#375DFB]"
                                     }`}
                >
                  <span className="truncate">New Client</span>
                </Button>

                <Button
                  onClick={() => setDrawerView("Saved_Client")}
                  variant="outline"
                  className={`w-1/2 sm:w-auto rounded-r-xl rounded-l-none justify-center border-[#E2E4E9]
                                    ${
                                      drawerView === "Saved_Client"
                                        ? "bg-white text-[#0A0A0A] border-[#E5E5E5] shadow-[0px_1px_2px_0px_#5258660F]"
                                        : "bg-[#F5F5F5] text-[#525866] hover:bg-white hover:border-[#375DFB] hover:text-[#375DFB]"
                                    }`}
                >
                  <span className="truncate">Saved Client</span>
                </Button>
              </div>

              {drawerView === "New_Client" ? (
                <>
                  <div className="flex flex-col gap-1 mb-4">
                    <Label className="text-[14px]">Contact Name</Label>
                    <Input
                      value={dealForm.contactName}
                      placeholder="Enter contact name"
                      onChange={(e) =>
                        setDealForm((p) => ({
                          ...p,
                          contactName: e.target.value,
                        }))
                      }
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col gap-1 mb-4">
                    <Label className="text-[14px]">Client</Label>

                    <SearchableSelect
                      options={clientOptions}
                      value={dealForm.clientId}
                      onValueChange={(value) =>
                        setDealForm((p) => ({ ...p, clientId: value }))
                      }
                      placeholder="Select Client"
                      selectClassName="w-full"
                      showAsDropdown={true}
                      showSearch={true}
                      emptyOptionsMessage="No clients found"
                      searchPlaceholder="Search client"
                      showAvatar={true}
                      showFooter={true}
                      showSyncFooter={false}
                    />
                  </div>

                  {dealForm.contactName && (
                    <div className="flex flex-col gap-1 mb-4">
                      <Label className="text-[14px]">Contact Name</Label>
                      <Input
                        value={dealForm.contactName}
                        readOnly
                        className="bg-[#F2F3F9] cursor-not-allowed"
                      />
                    </div>
                  )}
                </>
              )}

              <div className="flex flex-col gap-1 mb-4">
                <Label className="text-[14px]">Company</Label>
                <Input
                  value={dealForm.company}
                  placeholder="Enter company name"
                  onChange={(e) =>
                    setDealForm((p) => ({ ...p, company: e.target.value }))
                  }
                  readOnly={drawerView === "Saved_Client"}
                  className={
                    drawerView === "Saved_Client"
                      ? "bg-[#F2F3F9] cursor-not-allowed"
                      : ""
                  }
                />
              </div>

              <div className="flex w-full justify-between items-center gap-3 mb-4">
                <div className="flex flex-col gap-2 flex-1 w-full">
                  <Label className="text-[14px] whitespace-nowrap">Email</Label>
                  <Input
                    placeholder="eg., johndoe@example.com"
                    value={dealForm.email}
                    onChange={(e) => {
                      setDealForm((p) => ({ ...p, email: e.target.value }));
                    }}
                    readOnly={drawerView === "Saved_Client"}
                    className={
                      drawerView === "Saved_Client"
                        ? "bg-[#F2F3F9] cursor-not-allowed"
                        : ""
                    }
                  />
                </div>

                <div
                  className={`flex flex-col gap-2 flex-1 w-full ${
                    drawerView === "Saved_Client"
                      ? "pointer-events-none rounded-lg bg-[#F2F3F9] p-2"
                      : ""
                  }`}
                >
                  <PhoneNumberCodeInput
                    id="phone"
                    label="Phone Number"
                    countryCode={dealForm.contactCountryCode}
                    handleCodeChange={(value: any) => {
                      if (drawerView === "Saved_Client") return;
                      const nextCode = value?.code
                        ? value.code
                        : value || "+61";
                      setDealForm((p) => ({
                        ...p,
                        contactCountryCode: nextCode,
                      }));
                    }}
                    phoneNumber={dealForm.phone}
                    handlePhoneChange={(value: any) =>
                      drawerView === "Saved_Client"
                        ? undefined
                        : setDealForm((p) => ({ ...p, phone: value }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border border-[#E1E4EA] rounded-[10px]">
              <h1 className="font-semibold border-b border-[#EBEEF4] pb-4 pt-1 text-[16px] mb-3">
                Deal details
              </h1>

              <div className="flex flex-col gap-1 mb-6">
                <Label className="text-[14px]">Deal Name</Label>
                <Input
                  value={dealForm.dealName}
                  placeholder="Enter deal name"
                  onChange={(e) =>
                    setDealForm((p) => ({ ...p, dealName: e.target.value }))
                  }
                />
              </div>

              <div className="flex flex-col gap-1 mb-6 w-full">
                <Label className="text-[14px]">Status</Label>

                <Select
                  value={dealForm.status}
                  onValueChange={(value) =>
                    setDealForm((p) => ({ ...p, status: value as Status }))
                  }
                >
                  <SelectTrigger className="w-full h-[40px] rounded-[10px] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33] data-[state=open]:border-[#4D4DFF] border-[#E4E5E7]">
                    <div className="flex items-center gap-2 w-full">
                      <SelectValue placeholder="Select Status">
                        {dealForm.status ? (
                          <span className="text-[12px]">
                            {dealForm.status && (
                              <StatusBadge status={dealForm.status} />
                            )}
                          </span>
                        ) : (
                          <span className="text-[12px] text-[#868C98]">
                            Select Status
                          </span>
                        )}
                      </SelectValue>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="border-[#E2E4E9] rounded-[16px] w-full max-h-100 overflow-y-auto p-2">
                    <SelectGroup className="list">
                      {statusOptions.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="h-11 flex items-center gap-2 px-3 w-full hover:bg-gray-50 cursor-pointer"
                        >
                          <StatusBadge status={option.value} />
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1 mb-6">
                <Label className="text-[14px]">Owner</Label>

                <SearchableSelect
                  options={ownerOptions}
                  value={dealForm.ownerId}
                  onValueChange={(value) =>
                    setDealForm((p) => ({ ...p, ownerId: value }))
                  }
                  placeholder="Assign Owner"
                  selectClassName="w-full"
                  showAsDropdown={true}
                  showSearch={true}
                  emptyOptionsMessage="No owners found"
                  searchPlaceholder="Search owner"
                  showAvatar={true}
                  showFooter={true}
                  showAddOwnerFooter={true}
                  onAddOwnerClick={() => {
                    console.log("Add owner clicked");
                  }}
                />
              </div>

              <div className="flex flex-col gap-1 mb-6">
                <Label className="text-[14px]">Deal value</Label>
                <span className="text-[#525866] text-sm font-[300]">
                  Estimated value before a proposal is accepted
                </span>

                <div className="w-full flex items-center gap-0 border border-[#E2E4E9] rounded-lg">
                  <div className="pl-3 pr-1 h-[40px] flex items-center rounded-l-lg border-none text-[#868C98] text-[14px]">
                    $
                  </div>
                  <Input
                    type="number"
                    value={dealForm.value}
                    placeholder="0.00"
                    className="w-full rounded-lg border-transparent !shadow-none focus-visible:border-transparent"
                    onChange={(e) =>
                      setDealForm((p) => ({
                        ...p,
                        value: Number(e.target.value || 0),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1 mb-6 flex-1">
                <Label className="text-[14px]">Projected Close Date</Label>

                <CustomCalender
                  shortcuts={[]}
                  date={dealForm.projectedCloseDate}
                  handleDateChange={(date: any) =>
                    setDealForm((p) => ({ ...p, projectedCloseDate: date }))
                  }
                  handleApplySelectedDate={(date: any) =>
                    setDealForm((p) => ({ ...p, projectedCloseDate: date }))
                  }
                  handleCancelSelectedDate={() =>
                    setDealForm((p) => ({ ...p, projectedCloseDate: "" }))
                  }
                  calendarOpen={calendarOpen}
                  setCalendarOpen={setCalendarOpen}
                  className="w-full"
                />
              </div>

              <div className="flex flex-col gap-1 mb-6">
                <Label className="text-[14px]">Priority</Label>

                <div className="flex items-center gap-4 flex-wrap">
                  {priorityOptions
                    .slice()
                    .sort((a, b) => {
                      const order: Record<Priority, number> = {
                        High: 1,
                        Medium: 2,
                        Low: 3,
                      };
                      return order[a.value] - order[b.value];
                    })
                    .map((option) => {
                      const isSelected = dealForm.priority === option.value;

                      return (
                        <label
                          key={option.value}
                          htmlFor={option.value}
                          className={`min-h-36 w-[220px] cursor-pointer rounded-[14px] border p-4 transition-all
                              ${
                                isSelected
                                  ? "border-[#375DFB] bg-[#EEF4FF] shadow-[0px_0px_0px_3px_#375DFB33]"
                                  : "border-[#E2E4E9] bg-white hover:border-[#375DFB]"
                              }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span
                              className={`px-3 py-1 rounded-full text-[12px] font-medium
                                  ${
                                    option.value === "High"
                                      ? "bg-[#F8C9D2] text-[#710E21]"
                                      : ""
                                  }
                                  ${
                                    option.value === "Medium"
                                      ? "bg-[#FFDAC2] text-[#6E330C]"
                                      : ""
                                  }
                                  ${
                                    option.value === "Low"
                                      ? "bg-[#C2D6FF] text-[#162664]"
                                      : ""
                                  }
                                `}
                            >
                              {option.label}
                            </span>

                            <input
                              type="radio"
                              id={option.value}
                              name="priority"
                              value={option.value}
                              checked={isSelected}
                              onChange={(e) =>
                                setDealForm((p) => ({
                                  ...p,
                                  priority: e.target.value as Priority,
                                }))
                              }
                              className="h-4 w-4 accent-[#375DFB]"
                            />
                          </div>

                          <div className="mt-3">
                            <p className="text-[14px] font-medium text-[#111827]">
                              {option.label}
                            </p>

                            <p className="text-[12px] text-[#525866] mt-1 leading-4">
                              {priorityHint[option.value as Priority]}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                </div>
              </div>

              <div className="flex flex-col gap-1 mb-6">
                <Label className="text-[14px]">Attach Proposal</Label>

                <MultiSelect
                  key={proposals.length}
                  selectList={proposals}
                  searchPlaceholder="Search proposal"
                  showSearch={true}
                  listPlaceholder="Select proposal"
                  emptyOptionsMessage="No proposals found"
                  selectedValues={dealForm.proposal}
                  updatedSelectedValues={(values) =>
                    setDealForm((p) => ({
                      ...p,
                      proposal: values,
                    }))
                  }
                />
              </div>

              <div className="flex flex-col gap-1 mb-6">
                <Label className="text-[14px]">
                  Attach Other Docs{" "}
                  <span className="text-[#525866] font-[400]">(Optional)</span>
                </Label>

                <div className="w-full border border-[#E2E4E9] rounded-lg bg-white px-3 py-3 flex items-center justify-between hover:border-[#375DFB]">
                  <div className="flex gap-4 items-start w-full">
                    {isPdf ? (
                      <img
                        src="/assets/components/PDF-file-format-icon.svg"
                        alt="empty_file"
                        className="w-12 h-12"
                      />
                    ) : isDoc ? (
                      <span className="text-[12px] font-semibold text-blue-600">
                        DOC
                      </span>
                    ) : isImage ? (
                      <span className="text-[12px] font-semibold text-green-600">
                        IMG
                      </span>
                    ) : (
                      <img
                        src="/assets/components/empty_file.svg"
                        alt="empty_file"
                        className="w-12 h-12"
                      />
                    )}

                    <div className="flex flex-col gap-2 w-full">
                      <div className="flex items-start justify-between gap-4 w-full">
                        <div className="flex flex-col items-start gap-1">
                          {dealForm.attachDocs?.name ? (
                            <span className="text-[14px] font-semibold text-black">
                              {dealForm.attachDocs.name}
                            </span>
                          ) : (
                            <>
                              <span className="text-[14px] font-semibold text-black">
                                Upload File
                              </span>
                              <span className="text-[14px] font-normal text-[#525866]">
                                PDF, Docx, Image
                              </span>
                            </>
                          )}

                          {dealForm.attachDocs?.name && (
                            <span className="text-[12px] text-[#525866] flex items-center gap-2">
                              <span>
                                {formatFileSize(dealForm.attachDocs.size)}
                              </span>
                              <Dot
                                size={4}
                                className="rounded-full bg-[#525866]"
                              />
                              {uploadStatus === "uploading" && (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  Uploading...
                                </>
                              )}

                              {uploadStatus === "success" && (
                                <span className="flex items-center gap-1 font-medium text-black">
                                  <CheckCircle2
                                    fill="#38C793"
                                    className="w-5 h-5 text-white"
                                  />
                                  Completed
                                </span>
                              )}
                            </span>
                          )}
                        </div>

                        {dealForm.attachDocs ? (
                          uploadStatus === "uploading" ? (
                            <button
                              type="button"
                              className="text-[#525866] hover:text-red-500"
                              onClick={() => {
                                setDealForm((p) => ({
                                  ...p,
                                  attachDocs: null,
                                }));
                                setUploadStatus("idle");
                                setUploadProgress(0);
                              }}
                            >
                              <X className="w-5 h-5" />
                            </button>
                          ) : uploadStatus === "success" ? (
                            <button
                              type="button"
                              className="text-[#525866] hover:text-red-500"
                              onClick={() => {
                                setDealForm((p) => ({
                                  ...p,
                                  attachDocs: null,
                                }));
                                setUploadStatus("idle");
                                setUploadProgress(0);
                              }}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          ) : null
                        ) : (
                          <label
                            htmlFor="attachDocs"
                            className="cursor-pointer"
                          >
                            <Button
                              asChild
                              variant="outline"
                              className="flex items-center gap-2 text-[#525866] text-[14px] font-semibold border-[#E2E4E9]"
                            >
                              <span>Upload</span>
                            </Button>
                          </label>
                        )}
                      </div>

                      {dealForm.attachDocs?.name &&
                        uploadStatus === "uploading" && (
                          <div className="w-full h-[6px] rounded-full bg-[#EEF0F6] overflow-hidden">
                            <div
                              className="h-full bg-[#375DFB] rounded-full transition-all duration-200"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        )}
                    </div>
                  </div>

                  <input
                    id="attachDocs"
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;

                      setDealForm((p) => ({
                        ...p,
                        attachDocs: file,
                      }));

                      if (!file) return;

                      setUploadStatus("uploading");
                      setUploadProgress(0);

                      let progress = 0;
                      const interval = setInterval(() => {
                        progress += 10;
                        setUploadProgress(progress);

                        if (progress >= 100) {
                          clearInterval(interval);
                          setUploadStatus("success");
                        }
                      }, 250);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <Label className="text-[14px]">Notes</Label>
                <div className="border border-[#E2E4E9] rounded-[12px] box-shadow: 0px 1px 2px 0px #E4E5E73D;">
                  <Editor
                    initialValue={
                      dealForm.notes?.json
                        ? typeof dealForm.notes.json === "string"
                          ? dealForm.notes.json
                          : JSON.stringify(dealForm.notes.json)
                        : ""
                    }
                    onChange={(value) =>
                      setDealForm((p) => ({
                        ...p,
                        notes: { json: value.json, html: value.html },
                      }))
                    }
                    showAttrButton={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default memo(AddDealDrawer);
