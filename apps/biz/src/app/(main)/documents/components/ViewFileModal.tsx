"use client";

import { useState } from "react";
import { Trash2, Download, ExternalLink, X, SendHorizonal } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { documentDetails } from "../dummyData";
import Image from "next/image";
import { Button, Input } from "@spmfrontend/ui-components";

export default function ViewFileModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const doc = documentDetails;
  const [activeTab, setActiveTab] = useState<"activity" | "note" | "version">(
    "activity",
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 " />

        <Dialog.Content className="fixed right-0 top-0 z-50 h-[98vh] my-4 rounded-2xl  mx-4 max-w-[420px] min-w-[420px] bg-white shadow-xl outline-none flex flex-col">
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
                  {doc?.name}
                </p>
                <p className="text-xs text-[#737373]">{doc?.size}</p>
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
                  {doc?.assignedClient?.name}
                </span>
              </div>

              <div className="grid  grid-cols-[160px_10px_1fr] items-center">
                <span className="text-[#525866] text-sm">Job</span>
                <span className="text-[#525866] text-sm">:</span>
                <span className="text-[#0A0D14] font-medium text-sm">
                  {doc?.assignedJob}
                </span>
              </div>

              <div className="grid  grid-cols-[160px_10px_1fr] items-center">
                <span className="text-[#525866] text-sm">Uploaded Date</span>
                <span className="text-[#525866] text-sm">:</span>
                <span className="text-[#0A0D14] font-medium text-sm">
                  {new Date(doc.uploadedAt).toLocaleDateString()}
                </span>
              </div>

              <div className="grid grid-cols-[160px_10px_1fr] items-center">
                <span className="text-[#525866] text-sm">Upload By</span>
                <span className="text-[#525866] text-sm">:</span>
                <span className="text-[#0A0D14] font-medium text-sm">
                  {doc?.uploadedBy?.name}
                </span>
              </div>

              <div className="grid grid-cols-[160px_10px_1fr] items-center">
                <span className="text-[#525866] text-sm">Status </span>
                <span className="text-[#525866] text-sm">:</span>
                <span
                  className={`inline-flex px-2 py-1 rounded-md text-sm font-medium w-fit ${
                    doc?.status === "Approved"
                      ? "bg-green-50 text-green-700 border border-green-700"
                      : doc?.status === "Pending"
                      ? "bg-yellow-50 text-yellow-700 border border-yellow-700"
                      : "bg-red-50 text-red-700 border border-red-700"
                  }`}
                >
                  {doc?.status}
                </span>
              </div>

              <div className="grid grid-cols-[160px_10px_1fr] items-center">
                <span className="text-[#525866] text-sm">Send By Email </span>
                <span className="text-[#525866] text-sm">:</span>
                <Button variant='ghost' className="inline-flex items-center h-8 w-24 bg-[#375DFB]   font-medium p-1 ] text-white hover:bg-[#2e57fa] hover:text-white">Send</Button>
              </div>
            </div>

            <div className="flex justify-between">
              {doc?.actions?.canDelete && (
                <ActionButton icon={<Trash2 size={14} />} label="Delete" />
              )}
              {doc.actions.canDownload && (
                <ActionButton icon={<Download size={14} />} label="Download" />
              )}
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
                  <div className="flex flex-col h-[calc(100vh-480px)] w-full gap-3 overflow-auto border border-[#E2E4E9] rounded-lg p-2">
                    {doc.activity.map((item) => (
                      <ActivityItem
                        key={item.id}
                        time={`${new Date(item.at).toLocaleString()}   `}
                        text={`  ${item.by}  ${item.action}`}
                      />
                    ))}
                  </div>
                )}

                {activeTab === "note" && (
                  <div className="flex relative flex-col h-[calc(100vh-480px)]  w-full gap-3 overflow-auto border border-[#E2E4E9] rounded-lg p-3">
                    <div className="flex flex-col gap-3 max-h-full  overflow-y-auto">
                      {doc.notes?.length ? (
                        doc.notes.map((note) => (
                          <div
                            key={note.id}
                            className="flex gap-2  items-center"
                          >
                            <Image
                              src="/assets/components/avatar.svg"
                              alt="profilepic"
                              width={20}
                              height={20}
                            />
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-[#0A0D14]">
                                {note.by}
                              </span>
                              <p className="text-xs text-[#525866]">
                                {note.message}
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
                      />
                      <button className="h-12 w-12 flex items-center justify-center rounded-full bg-[#4F46E5] text-white">
                        <SendHorizonal size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "version" && (
                  <div className="flex flex-col gap-3 h-[calc(100vh-490px)] w-full overflow-auto border border-[#E2E4E9] rounded-lg p-2">
                    {doc?.version.map((item) => (
                      <ActivityItem
                        key={item.id}
                        time={`${new Date(item.at).toLocaleString()}  `}
                        text={`  ${item.by}  ${item.action}`}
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
