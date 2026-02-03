"use client";

import { useEffect, useState } from "react";
import {
  Trash2,
  Download,
  ExternalLink,
  X,
  SendHorizonal,
  Loader2,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

import Image from "next/image";
import { Button, Input } from "@spmfrontend/ui-components";
import { useDataStore } from "@/app/store/data.store";
import { apiGet, apiPost } from "@/app/helper/api";
import { useToast } from "@spmfrontend/ui-components";
export default function ViewFileModal({
  open,
  onOpenChange,
  id,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: string | null;
}) {
  const [activeTab, setActiveTab] = useState<"activity" | "note" | "version">(
    "activity",
  );
  const cache = useDataStore((state: any) => state.cache);
  const customfetch = useDataStore((state: any) => state.fetch);
  const singleDocs = cache["singleDocs"];
  const modalData = singleDocs?.data?.data ?? null;
  const [loadingNote, setLoadingNote] = useState(false);
  const [note, setNote] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [emails, setEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [openEmail, setOpenEmail] = useState(false);
  const toast = useToast();
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const addEmail = (value: string) => {
    const email = value.trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) return;
    if (emails.includes(email)) return;

    setEmails((prev) => [...prev, email]);
  };

  const fetchSingleDoc = () => {
    if (!id) return;

    customfetch(
      "singleDocs",
      () => apiGet<any>(`/folders/doc/${id}`).then((r) => r.data),
      { force: true },
    );
  };

  useEffect(() => {
    if (open) {
      fetchSingleDoc();
    }
  }, [open, id]);

  const userId = modalData?.id;

  const handleAddNote = async () => {
    if (!note.trim() || !userId) return;

    setLoadingNote(true);
    try {
      await apiPost(`/folders/doc/note/${userId}`, { note });
      setNote("");
      await fetchSingleDoc();
      setLoadingNote(false);
    } catch (error) {
      console.error(error);
      setLoadingNote(false);
    }
  };

  const sendByEmail = async () => {
    if (!emails.length || !id) return;
    setLoadingEmail(true);
    try {
      await apiPost("/folders/doc/send-email", {
        documentIds: [id],
        emails,
      });
      toast.push({
        message: "Document sent successfully.",
        type: "success",
      });

      setLoadingEmail(false);
      setOpenEmail(false);
      setEmails([]);
    } catch (error) {
      console.log(error);
      setLoadingEmail(false);
    }
  };

  return (
    <>
      <Dialog.Root open={openEmail} onOpenChange={setOpenEmail}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg focus:outline-none">
            <div className="flex flex-col gap-2">
              <Dialog.Title className="text-base font-semibold text-[#0A0D14]">
                Send Emails
              </Dialog.Title>
            </div>

            <div className=" mt-4 flex flex-wrap items-center gap-2 border rounded-md px-2 py-2 focus-within:border-blue-500">
              {emails.map((email) => (
                <span
                  key={email}
                  className="flex items-center gap-1 bg-gray-100 text-sm px-2 py-1 rounded-full"
                >
                  {email}
                  <button
                    onClick={() =>
                      setEmails((prev) => prev.filter((e) => e !== email))
                    }
                    className="text-gray-500 hover:text-black"
                  >
                    ×
                  </button>
                </span>
              ))}

              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addEmail(emailInput);
                    setEmailInput("");
                  }

                  if (e.key === "Backspace" && !emailInput && emails.length) {
                    setEmails((prev) => prev.slice(0, -1));
                  }
                }}
                placeholder={
                  emails.length ? "" : "Add email (press Enter or ,)"
                }
                className="flex-1 min-w-[160px] border-none outline-none text-sm"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <Dialog.Close asChild>
                <button className="h-10 w-44 rounded-md border border-[#E5E7EB] px-4 text-sm font-medium text-[#525866] hover:bg-[#F9FAFB]">
                  Cancel
                </button>
              </Dialog.Close>

              <button
                onClick={sendByEmail}
                disabled={loadingEmail || !emails.length}
                className="h-10 flex items-center justify-center w-44 rounded-md bg-[#4D4DFF] px-4 text-sm font-medium text-white hover:bg-[#4338CA]"
              >
                {loadingEmail ? <Loader2 className="animate-spin" /> : "Send"}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 " />

          <Dialog.Content className="fixed right-0 top-0 z-50 h-[98vh] my-4 rounded-2xl  mx-4 max-w-[420px] min-w-[420px] bg-white shadow-xl outline-none flex flex-col">
            <Dialog.Title></Dialog.Title>
            <div className="flex items-start justify-between  p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 ">
                  <Image
                    src="/assets/components/pdf_format.svg"
                    alt="pdf"
                    width={35}
                    height={35}
                  />
                </div>

                <div>
                  <p className="text-sm font-medium text-[#0A0D14]">
                    {modalData?.item_name}
                  </p>
                  <p className="text-xs text-[#737373]">
                    {modalData?.size_bytes
                      ? `${(modalData.size_bytes / (1024 * 1024)).toFixed(
                          2,
                        )} MB`
                      : "--"}
                  </p>
                </div>
              </div>

              <Dialog.Close className="rounded-md p-1 text-[#737373] hover:bg-gray-100 hover:text-[#0A0D14]">
                <X size={18} />
              </Dialog.Close>
            </div>

            <div className="flex-1 overflow-y-auto px-4 space-y-2">
              <div className="rounded-lg bg-[#F7F8FA]  pt-2  flex justify-center">
                <Image
                  src="/assets/components/SAPimage.png"
                  alt="preview"
                  width={200}
                  height={100}
                />
              </div>

              <div className="flex flex-col gap-3 pl-1 ">
                <div className="grid grid-cols-[160px_10px_1fr]  items-center">
                  <span className="text-[#525866] text-sm">Assigned to</span>
                  <span className="text-[#525866] text-sm">:</span>
                  <span className="text-[#0A0D14] font-medium text-sm">
                    {"Dianne Russell"}
                  </span>
                </div>

                <div className="grid  grid-cols-[160px_10px_1fr] items-center">
                  <span className="text-[#525866] text-sm">Job</span>
                  <span className="text-[#525866] text-sm">:</span>
                  <span className="text-[#0A0D14] font-medium text-sm">
                    {"BAS"}
                  </span>
                </div>

                <div className="grid  grid-cols-[160px_10px_1fr] items-center">
                  <span className="text-[#525866] text-sm">Uploaded Date</span>
                  <span className="text-[#525866] text-sm">:</span>
                  <span className="text-[#0A0D14] font-medium text-sm">
                    {new Date(modalData?.updated_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="grid grid-cols-[160px_10px_1fr] items-center">
                  <span className="text-[#525866] text-sm">Upload By</span>
                  <span className="text-[#525866] text-sm">:</span>
                  <span className="text-[#0A0D14] font-medium text-sm">
                    {modalData?.business_user?.first_name}
                  </span>
                </div>

                <div className="grid grid-cols-[160px_10px_1fr] items-center">
                  <span className="text-[#525866] text-sm">Status </span>
                  <span className="text-[#525866] text-sm">:</span>
                  {modalData?.document_status && (
                    <span
                      className={`inline-flex px-2 py-1 rounded-md text-sm font-medium w-fit ${
                        modalData?.document_status === "APPROVED"
                          ? "bg-green-50 text-green-700 border border-green-700"
                          : modalData?.document_status === "PENDING"
                          ? "bg-yellow-50 text-yellow-700 border border-yellow-700"
                          : "bg-red-50 text-red-700 border border-red-700"
                      }`}
                    >
                      {modalData?.document_status}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-[160px_10px_1fr] items-center">
                  <span className="text-[#525866] text-sm">Send By Email </span>
                  <span className="text-[#525866] text-sm">:</span>
                  <Button
                    onClick={() => setOpenEmail(true)}
                    variant="ghost"
                    className="inline-flex items-center h-8 w-24 bg-[#375DFB]   font-medium p-1 ] text-white hover:bg-[#2e57fa] hover:text-white"
                  >
                    Send
                  </Button>
                </div>
              </div>

              <div className="flex justify-between">
                <ActionButton icon={<Trash2 size={14} />} label="Delete" />

                <ActionButton icon={<Download size={14} />} label="Download" />

                <ActionButton icon={<ExternalLink size={14} />} label="Open" />
              </div>

              <div>
                <div className="flex bg-[#F5F7FA] rounded-lg p-1 justify-between items-center text-sm">
                  <Tab
                    active={activeTab === "activity"}
                    onClick={() => setActiveTab("activity")}
                  >
                    Activity
                  </Tab>
                  <Tab
                    active={activeTab === "note"}
                    onClick={() => setActiveTab("note")}
                  >
                    Note
                  </Tab>
                  <Tab
                    active={activeTab === "version"}
                    onClick={() => setActiveTab("version")}
                  >
                    Version History
                  </Tab>
                </div>

                <div className="mt-3 ">
                  {activeTab === "activity" && (
                    <div className="flex flex-col h-[calc(100vh-490px)] w-full gap-3 overflow-auto border border-[#E2E4E9] rounded-lg p-2">
                      {modalData?.activities?.map((item: any) => (
                        <ActivityItem
                          key={item.id}
                          time={`${new Date(
                            item.created_at,
                          ).toLocaleString()}   `}
                          text={`  ${item.business_user.first_name}  ${item.activity_type}`}
                        />
                      ))}
                    </div>
                  )}

                  {activeTab === "note" && (
                    <div className="flex relative flex-col h-[calc(100vh-490px)]  w-full gap-3 overflow-auto border border-[#E2E4E9] rounded-lg p-3">
                      <div className="flex flex-col gap-3 max-h-[70%]  overflow-y-auto">
                        {modalData.notes?.length ? (
                          modalData?.notes?.map((note: any) => (
                            <div
                              key={note?.id}
                              className="flex gap-2  items-center  border-b-[1px] border-gray-300  py-2 "
                            >
                              <Image
                                src="/assets/components/avatar.svg"
                                alt="profilepic"
                                width={20}
                                height={20}
                              />
                              <div className="flex flex-col ">
                                <span className="text-sm font-medium text-[#0A0D14]">
                                  {modalData?.business_user ? (
                                    <span className="text-blue-400 text-sm font-normal">
                                      Me
                                    </span>
                                  ) : (
                                    <span className="text-gray-400">user</span>
                                  )}
                                </span>
                                <p className="text-xs text-[#525866]">
                                  {note?.note_text}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-[#737373]">
                            No notes available
                          </p>
                        )}
                      </div>

                      <div className=" absolute bottom-4 w-[97%] flex items-center gap-4  pt-2  ">
                        <Input
                          placeholder="Type notes...."
                          className="w-[82%] pl-3 text-[#868C98] rounded-full"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !loadingNote) {
                              e.preventDefault();
                              handleAddNote();
                            }
                          }}
                        />
                        <button
                          onClick={handleAddNote}
                          disabled={loadingNote}
                          className="h-12 w-12 flex items-center justify-center rounded-full bg-[#4F46E5] text-white"
                        >
                          <SendHorizonal size={18} />
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === "version" && (
                    <div className="flex flex-col gap-3 h-[calc(100vh-490px)] w-full overflow-auto border border-[#E2E4E9] rounded-lg p-2">
                      {modalData?.versions?.map((item: any) => (
                        <ActivityItem
                          key={item.id}
                          time={`${new Date(
                            item.created_at,
                          ).toLocaleString()}  `}
                          text={`  ${"Updated by "}  ${
                            item.updated_by.first_name
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function ActionButton({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      className={`flex items-center justify-center gap-2 rounded-md border border-[#E2E4E9] text-[#525866] px-3 py-1 w-32 text-base hover:bg-gray-50 `}
    >
      {icon}
      {label}
    </button>
  );
}

function Tab({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-1 py-1 transition-colors w-32 rounded-md ${
        active
          ? "bg-white text-[#0E121B]"
          : "text-[#99A0AE] hover:text-[#0A0D14]"
      }`}
    >
      {children}
    </button>
  );
}
function ActivityItem({ time, text }: { time: string; text: string }) {
  return (
    <div className="grid grid-cols-[140px_20px_1fr] items-center pl-2 text-[#525866]">
      <span className="text-xs font-medium">{time}</span>

      <span className="text-xs font-medium text-center">-</span>

      <div className="flex items-center gap-3">
        <Image
          src="/assets/components/avatar.svg"
          alt="profilepic"
          width={20}
          height={20}
          className="rounded-full"
        />
        <span className="text-xs font-medium">{text}</span>
      </div>
    </div>
  );
}
