import { Button, Drawer, DrawerContent, DrawerHeader, DrawerTitle, Label, RowActionMenu } from "@spmfrontend/ui-components";
import { ArrowUpRight, CircleX, Copy, MoreVertical, PencilLine, Plus, SendHorizonal, Trash2 } from "lucide-react";

export function ProposalDetailsDrawer({
    open,
    setOpen
}: {
    open: boolean;
    setOpen: (open: boolean) => void;
}) {
    return (
        <div>
            <Drawer direction="right" open={open} onOpenChange={setOpen}>
                <DrawerContent>
                    <div className="relative bg-[#F6F8FA] h-full rounded-[10px]">
                        <DrawerHeader className="p-0 bg-white rounded-t-[10px]">
                            <DrawerTitle>
                                <div className="px-4 py-3 flex justify-between items-center border-b border-[#E2E4E9]">
                                    <div className="flex flex-col">
                                        <div className="flex gap-3 justify-start items-center">
                                            <span className="text-[16px] font-semibold">Web Development Package</span>
                                            <span className="text-[12px] text-[#737373] font-medium">Draft</span>
                                        </div>
                                        <span className="text-[14px] text-[#525866] font-medium">P-017</span>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                        {/* <Button
                                            variant="secondaryoutline"
                                            onClick={() => { }}
                                        > */}
                                        <div className="border p-3 rounded-[10px]">
                                            <RowActionMenu
                                                trigger={<MoreVertical size={16} />}
                                                actions={[
                                                    {
                                                        label: "Edit",
                                                        onClick: () => 
                                                            // onEditProposal(item.id)
                                                        console.log("Edit")
                                                        ,
                                                        icon: <PencilLine size={16} />,
                                                        // visible: item.status?.toLowerCase() === "draft",
                                                    },
                                                    {
                                                        label: "Add to Deal",
                                                        onClick: () => console.log("Add to Deal"),
                                                        icon: <Plus size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Duplicate",
                                                        onClick: () => 
                                                            // copyProposal(item.id)
                                                            console.log("Duplicate")
                                                        ,
                                                        icon: <Copy size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Mark as Lost",
                                                        onClick: () => console.log("Mark as Lost"),
                                                        icon: <CircleX size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Delete",
                                                        onClick: () => console.log("Delete"),
                                                        icon: <Trash2 size={16} />,
                                                        variant: "danger",
                                                        separatorBefore: true,
                                                        visible: true,
                                                    },
                                                ]}
                                            />
                                        </div>
                                        {/* </Button> */}
                                        <Button
                                            variant="primary"
                                            onClick={() => { }}
                                        >
                                            Resend
                                            <SendHorizonal size={16} />
                                        </Button>
                                    </div>
                                </div>
                            </DrawerTitle>
                        </DrawerHeader>
                        <div className="p-6 space-y-6">
                            <div className="flex flex-col gap-8 justify-center items-start bg-white border border-[#E1E4EA] p-6 rounded-[12px]">
                                <div className="flex items-center justify-center">
                                    <div className="bg-blue-300 rounded-full w-[40px] h-[40px]"></div>
                                    <div className="flex flex-col justify-center ml-5">
                                        <span className="text-[16px] font-medium">Marcus Green</span>
                                        <span className="text-[14px] text-[#525866]">marcusgreen@gmail.com</span>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1 justify-center w-full">
                                    <span className="text-[14px] font-medium">Proposal Link</span>
                                    <div className="flex items-center justify-between">
                                        <div className="flex">
                                            <Label className="text-[14px] border border-[#E2E4E9] px-3 py-2 rounded-l-lg">https://soleproposallink.com</Label>
                                            <Button variant="secondaryoutline" className="rounded-l-none bg-[#F6F8FA] hover:border-[#E2E4E9] hover:bg-[#E1E4E9] hover:text-black">
                                                <Copy size={16} />
                                                Copy
                                            </Button>
                                        </div>
                                        <Button
                                            variant="outline"
                                            className="text-[14px]"
                                        >
                                            Client View
                                            <ArrowUpRight size={16} />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-8 justify-center items-start bg-white border border-[#E1E4EA] p-6 rounded-[12px]">
                                <div className="flex flex-col gap-1 justify-center w-full">
                                    <span className="text-[16px] font-semibold border-b border-[#EBEEF4] pb-3 mb-3">Payment Method</span>
                                    <div className="flex items-center justify-center border border-[#E2E4E9] p-6 rounded-[12px] bg-[#F6F8FA]">
                                        <span className="text-[14px] text-[#525866] tracking-wide">No Payment Method</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-8 justify-center items-start bg-white border border-[#E1E4EA] p-6 rounded-[12px]">
                                <div className="flex flex-col gap-1 justify-center w-full">
                                    <span className="text-[16px] font-semibold border-b border-[#EBEEF4] pb-3 mb-3">Activity</span>
                                    <div className="flex items-center justify-center border border-[#E2E4E9] p-6 rounded-[12px] bg-[#F6F8FA]">
                                        <span className="text-[14px] text-[#525866] tracking-wide">No Activity</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </DrawerContent>
            </Drawer>


        </div >
    )
}