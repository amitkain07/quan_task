"use client";

import { Button, Input, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@spmfrontend/ui-components";
import { ChevronLeft, ChevronRight, Dot, Eye, PenLine, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import GeneralStep from "../GeneralStep";

type Step = "General" | "Introdution" | "Services" | "Additional" | "Terms & Sign" | "Next Step" | "Presentation";

const stepOrder: Step[] = [
    "General",
    "Introdution",
    "Services",
    "Additional",
    "Terms & Sign",
    "Next Step",
    "Presentation"
];

const contractLengthOptions = [
    { label: '1 Month', value: 1 },
    { label: '3 Month', value: 3 },
    { label: '6 Month', value: 6 },
    { label: '12 Month', value: 12 },
    { label: '24 Month', value: 24 },
    { label: '36 Month', value: 36 },
    { label: 'Custom', value: 'custom' }
]

export default function ProposalCreatePage() {
    const [proposalStatus, setProposalStatus] = useState("Not Saved");
    const [currentStep, setCurrentStep] = useState<Step>("General");
    const [proposalTriggerType, setProposalTriggerType] = useState("accept");

    const getStatusClass = () => {
        switch (proposalStatus) {
            case 'Not Saved':
                return 'text-[#F17B2C]';
            default:
                return '';
        }
    }

    const isCompletedStep = (step: Step) => {
        return stepOrder.indexOf(step) < stepOrder.indexOf(currentStep);
    }

    const proposalTrigger = (type: any) => {
        setProposalTriggerType(type);
    }

    const handleNextStep = () => {
        const nextStep = stepOrder[stepOrder.indexOf(currentStep) + 1];
        setCurrentStep(nextStep);
        setProposalStatus('Draft');
    }

    const handlePrevStep = () => {
        const prevStep = stepOrder[stepOrder.indexOf(currentStep) - 1];
        setCurrentStep(prevStep);
    }

    return (
        <div className="">
            <div className="py-4 px-6 flex justify-between items-center w-full border-b border-[#E2E4E9]">
                <div className="flex gap-4 items-center">
                    <h1 className="font-[500] text-[15px]">New Proposal</h1>
                    <div className="relative">
                        <Input
                            type="text"
                            placeholder="Proposal Name"
                            className="pe-[2.6rem] rounded-[10px] w-[25rem] focus-visible:border-ring focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33]"
                        />
                        <PenLine size={14} className="absolute top-4 right-3" />
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <span className={`${getStatusClass()} flex items-center`}><Dot size={30} /> {proposalStatus}</span>
                    <Select>
                        <SelectTrigger className="w-[200px] h-[40px] rounded-[10px] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33] data-[state=open]:border-[#4D4DFF]">
                            <SelectValue placeholder="Use Template" />
                        </SelectTrigger>
                        <SelectContent className="border-[#E2E4E9] rounded-[16px]">
                            <SelectGroup className="list">
                                {/* <SelectItem className="h-10" value="est">Eastern Standard Time (EST)</SelectItem> */}
                                <SelectItem className="h-10 flex items-center justify-center px-2 w-full" disabled value="none">No Template</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    <Button
                        variant='secondaryoutline'
                        className="flex gap-2 items-center"
                    >
                        <Eye size={14} />
                        Preview
                    </Button>
                    <Button
                        variant='secondaryoutline'
                    >
                        <Trash2 size={14} />
                    </Button>
                    <Button
                        variant='outline'
                        className="flex gap-2 items-center"
                    >
                        <Save size={14} />
                        Save as Draft
                    </Button>
                </div>
            </div>
            <div className="flex gap-3 justify-between py-4 px-6 shadow-[0px_16px_32px_-12px_#585C5F1A]">
                <div className="flex items-center gap-2 ms-[4rem]">
                    {stepOrder.map((step, idx) => (
                        <div
                            key={step}
                            className={`flex gap-2 items-center ${currentStep === step
                                ? "font-semibold text-black"
                                : "text-gray-400"
                                }`}
                        >
                            <div
                                className={`w-[20px] h-[20px] rounded-full border-2 flex items-center justify-center text-[10px] ${currentStep == step
                                    ? "border-blue-600 bg-blue-600 text-white"
                                    : isCompletedStep(step)
                                        ? "border-[#38C793] bg-[#38C793] text-white"
                                        : "border-gray-300"
                                    }`}
                            >
                                {idx + 1}
                            </div>
                            <div className="">
                                <span className="text-[12px]">{(step)}</span>
                            </div>
                            {idx < stepOrder.length - 1 && (
                                <div className="ml-2">
                                    <ChevronRight size={18} className="text-gray-300" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    {currentStep != "General" && <Button
                        variant='secondary'
                        onClick={() => handlePrevStep()}
                    >
                        <ChevronLeft size={14} />
                    </Button>}
                    <Button
                        variant="primary"
                        className="flex items-center gap-2"
                        onClick={() => handleNextStep()}
                    >
                        Next
                        <ChevronRight size={14} />
                    </Button>
                </div>
            </div>

            {currentStep == "General" &&
                <GeneralStep
                    proposalTrigger={proposalTrigger}
                    proposalTriggerType={proposalTriggerType}
                    contractLengthOptions={contractLengthOptions}
                />
            }
        </div>
    );
}