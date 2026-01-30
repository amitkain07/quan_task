"use client";

import React from "react";
import { Button, Drawer, DrawerContent, DrawerHeader, DrawerTitle, Label, RowActionMenu } from "@spmfrontend/ui-components";
import { ArrowUpRight, CircleX, Copy, Loader, MoreVertical, PencilLine, Plus, SendHorizonal, Trash2 } from "lucide-react";
import { Step } from "../list/page";
import { DetailsStep } from "../TemplateSteps/DetailsStep";
import { IntroStep } from "../TemplateSteps/IntroStep";
import { BrochureStep } from "../TemplateSteps/Brochure";
import { TempServicesStep } from "../TemplateSteps/TempServicesStep";
import { PricingStep } from "../TemplateSteps/PricingStep";
import { TermsStep } from "../TemplateSteps/TermsStep";
import { NextStep } from "../TemplateSteps/NextStep";
import StatusBadge from "../list/StatusBadge";
import { format } from "date-fns";
import AdditionalDocumentsList from "../TemplateSteps/AdditionalDocumentList";

export function ProposalDetailsDrawer({
    open,
    setOpen,
    stepOrder,
    currentStep,
    setCurrentStep,
    onEditProposal,
    copyProposal,
    markLostProposal,
    onDeleteProposal,
    proposalDetails,
    loading,
    appliedColor,
    getEmbedUrl,
    thumbnailType,
    handleThumbnailType,
    getServicePriceLabel,
    getServicePriceValue,
    getIndivisualServicePriceValue,
    getServiceEndDate,
    handlePreviewProposal,
    proposalLink,
    handleCopyProposalLink,
}: {
    open: boolean;
    setOpen: (open: boolean) => void;
    stepOrder: Step[];
    currentStep: Step;
    setCurrentStep: (step: Step) => void;
    onEditProposal: (proposalId: string) => void;
    copyProposal: (proposalId: string) => void;
    markLostProposal: (proposalId: string) => void;
    onDeleteProposal: (proposalId: string) => void;
    proposalDetails: any;
    loading: boolean;
    appliedColor: string;
    getEmbedUrl: (videoUrl: any) => any;
    thumbnailType: string;
    handleThumbnailType: (type: string) => void;
    getServicePriceLabel: any;
    getServicePriceValue: any;
    getIndivisualServicePriceValue: any;
    getServiceEndDate: any;
    handlePreviewProposal: (proposalData: any) => void;
    proposalLink: (proposalData: any) => string;
    handleCopyProposalLink: (proposalData: any) => void;
}) {

    const stepComponentMap: Record<Step, React.ReactNode> = {
        Details: (
            <DetailsStep proposalDetails={proposalDetails} />
        ),

        Introduction: (
            <IntroStep
                proposalDetails={proposalDetails}
                appliedColor={appliedColor}
                getEmbedUrl={getEmbedUrl}
                thumbnailType={thumbnailType}
                handleThumbnailType={handleThumbnailType}
            />
        ),

        Brochure: (
            <BrochureStep proposalDetails={proposalDetails} />
        ),

        Services: (
            <TempServicesStep proposalDetails={proposalDetails} />
        ),

        Pricing: (
            <PricingStep
                proposalDetails={proposalDetails}
                getServicePriceLabel={getServicePriceLabel}
                getServicePriceValue={getServicePriceValue}
                getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                appliedColor={appliedColor}
                getServiceEndDate={getServiceEndDate}
            />
        ),

        "Add. Docs.": (
            <AdditionalDocumentsList
                originalPdfUrl={proposalDetails?.addition_doc_urls || []}
            />
        ),

        Terms: (
            <TermsStep proposalDetails={proposalDetails} />
        ),

        "Next Step": (
            <NextStep proposalDetails={proposalDetails} />
        ),
    };

    return (
        <div>
            <Drawer direction="right" open={open} onOpenChange={setOpen}>
                <DrawerContent>
                    <div className="relative bg-[#F6F8FA] h-full rounded-[10px] overflow-y-auto">
                        {loading && (
                            <div className="flex flex-col gap-1 items-center justify-center h-full">
                                <Loader size={24} className="animate-spin" />
                                <p className="text-[#525866]">Loading...</p>
                            </div>
                        )}

                        <DrawerHeader className="p-0 bg-white rounded-t-[10px]">
                            <DrawerTitle>
                                <div className="px-4 py-6 flex justify-between items-center border-b border-[#E2E4E9]">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex gap-3 justify-start items-center">
                                            <span className="text-[16px] font-semibold">{proposalDetails?.proposal_name?.split("-")?.[0] ?? ""}</span>
                                            <StatusBadge status={proposalDetails?.status ? proposalDetails.status : "-"} />
                                        </div>
                                        <span className="text-[14px] text-[#525866] font-medium">{proposalDetails?.id?.split("-")?.[0] ?? ""}</span>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                        <div className="border p-3 rounded-[10px]">
                                            <RowActionMenu
                                                trigger={<MoreVertical size={16} />}
                                                actions={[
                                                    {
                                                        label: "Edit",
                                                        onClick: () => onEditProposal(proposalDetails?.id),
                                                        icon: <PencilLine size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Add to Deal",
                                                        onClick: () => console.log("Add to Deal"),
                                                        icon: <Plus size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Duplicate",
                                                        onClick: () => copyProposal(proposalDetails?.id),
                                                        icon: <Copy size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Mark as Lost",
                                                        onClick: () => markLostProposal(proposalDetails?.id),
                                                        icon: <CircleX size={16} />,
                                                        visible: true,
                                                    },
                                                    {
                                                        label: "Delete",
                                                        onClick: () => onDeleteProposal(proposalDetails?.id),
                                                        icon: <Trash2 size={16} />,
                                                        variant: "danger",
                                                        separatorBefore: true,
                                                        visible: true,
                                                    },
                                                ]}
                                            />
                                        </div>
                                        {proposalDetails?.status !== "DRAFT" && (
                                            <Button
                                                variant="primary"
                                                onClick={() => { }}
                                            >
                                                Resend
                                                <SendHorizonal size={16} />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </DrawerTitle>
                        </DrawerHeader>
                        <div className="p-6 space-y-6">
                            <div className="flex flex-col gap-8 justify-center items-start bg-white border border-[#E1E4EA] p-6 rounded-[12px]">
                                <div className="flex items-center justify-center">
                                    <div className="bg-blue-300 rounded-full w-[40px] h-[40px]"></div>
                                    <div className="flex flex-col justify-center ml-5">
                                        <span className="text-[16px] font-medium">{proposalDetails?.client?.client_name || "-"}</span>
                                        <span className="text-[14px] text-[#525866]">{proposalDetails?.client?.client_contacts?.map((item: any) => item.is_primary ? item.contact_email : "")}</span>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1 justify-center w-full">
                                    <span className="text-[14px] font-medium">Proposal Link</span>
                                    <div className="flex items-center justify-between">
                                        <div className="flex">
                                            <Label className="text-[14px] border border-[#E2E4E9] px-3 py-2 rounded-l-lg truncate w-[250px]">{proposalLink(proposalDetails)}</Label>
                                            <Button
                                                variant="secondaryoutline"
                                                className="rounded-l-none bg-[#F6F8FA] hover:border-[#E2E4E9] hover:bg-[#E1E4E9] hover:text-black"
                                                onClick={() => handleCopyProposalLink(proposalDetails)}
                                            >
                                                <Copy size={16} />
                                                Copy
                                            </Button>
                                        </div>
                                        <Button
                                            variant="outline"
                                            className="text-[14px]"
                                            onClick={() => handlePreviewProposal(proposalDetails)}
                                        >
                                            Client View
                                            <ArrowUpRight size={16} />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 justify-between px-8 border-b border-[#E2E4E9]">
                                <div className="flex items-center gap-5 sm:w-[50rem] xl:w-[68vw] lg:w-[64vw] md:w-[70rem] overflow-y-auto">
                                    {stepOrder.map((step, idx) => (
                                        <div
                                            key={step}
                                            onClick={() => setCurrentStep(step)}
                                            className={`relative cursor-pointer select-none px-2 py-3
                                                ${currentStep === step
                                                    ? "text-black font-medium"
                                                    : "text-[#525866] hover:text-black"
                                                }`}
                                        >
                                            <span className="text-[12px] whitespace-nowrap">{step}</span>

                                            <span
                                                className={`absolute left-0 bottom-0 h-[2px] w-full
                                                transform origin-left transition-transform duration-300 ease-out
                                                ${currentStep === step ? "scale-x-100" : "scale-x-0"}
                                                `}
                                                style={{ backgroundColor: currentStep === step ? "#375DFB" : 'transparent' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={`bg-white border border-[#E2E4E9] rounded-[10px]  ${currentStep === "Details" ? "px-6 py-4"
                                :
                                "border-t-[10px] shadow-[0px_16px_32px_-12px_#585C5F1A] "}`}
                                style={
                                    currentStep === "Details"
                                        ? { borderTopColor: '#E2E4E9' }
                                        : { borderTopColor: appliedColor }
                                }>
                                {currentStep !== "Details" && (
                                    <div className="flex items-center justify-between px-4 py-6 border-b border-[#E2E4E9]">
                                        <span className="text-[20px] font-medium">{proposalDetails?.message_from?.name}</span>
                                        <span className="text-[#525866] text-[14px]">Starting on {proposalDetails?.contract_start_type == "ON_SPECIFIC_DATE" ? proposalDetails?.contract_start_date ? format(proposalDetails?.contract_start_date, 'dd/MM/yyyy') : '--' : 'acceptance'}</span>
                                    </div>
                                )}
                                {stepComponentMap[currentStep]}
                            </div>

                            {currentStep === "Details" && (
                                <>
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
                                            {proposalDetails?.activity?.length > 0 ? (
                                                <div className="">
                                                    {proposalDetails?.activity?.map((item: any, index: number) => (
                                                        <div key={index} className="flex gap-4 py-4 relative">

                                                            <div className="relative flex flex-col items-center">
                                                                <div className="w-6 h-6 rounded-full border-2 border-[#0A0A0A] bg-white z-10" />
                                                                {index !== proposalDetails?.activity?.length - 1 && (
                                                                    <div className="absolute top-6 h-full border-l border-dashed border-[#CDD0D5]" />
                                                                )}
                                                            </div>

                                                            <div className="flex-1">
                                                                <p className="text-[14px] font-medium text-[#0A0A0A]">
                                                                    Proposal {item.type} by {item.created_by}
                                                                </p>
                                                            </div>

                                                            <div className="text-[14px] text-[#525866] whitespace-nowrap">
                                                                {format(new Date(item.created_at), "dd MMM yyy, h:mm a")}
                                                            </div>

                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center border border-[#E2E4E9] p-6 rounded-[12px] bg-[#F6F8FA]">
                                                    <span className="text-[14px] text-[#525866] tracking-wide">No Activity</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </DrawerContent>
            </Drawer>
        </div >
    )
}