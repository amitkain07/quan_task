'use client';

import { getFirstNameInitials, hexToRgb } from "@/lib/utils";
import { Button } from "@spmfrontend/ui-components";
import { Check, Mail, Phone, Plus, X } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { SplashScreenStep } from "./TemplateSteps/SplashScreenStep";
import { IntroStep } from "./TemplateSteps/IntroStep";
import { BrochureStep } from "./TemplateSteps/Brochure";
import { format } from "date-fns";
import { TempServicesStep } from "./TemplateSteps/TempServicesStep";
import { PricingStep } from "./TemplateSteps/PricingStep";
import { TermsStep } from "./TemplateSteps/TermsStep";
import { NextStep } from "./TemplateSteps/NextStep";
import { useEffect } from "react";

export default function ThemeStep({
    selectedTemplateType,
    handleSelectThemeTemplate,
    defaultColors,
    addedColors,
    selectedColor,
    appliedColor,
    showColorPicker,
    openColorPicker,
    handleColorChange,
    colorMode,
    setColorMode,
    handleAddNewColor,
    removeAddedColor,
    handleApplyColor,
    themeSteps,
    handleCurrentThemeStep,
    currentThemeStep,
    applyBgStyle,
    proposalData,
    proposalDetails,
    getEmbedUrl,
    handleThumbnailType,
    thumbnailType,
    getServicePriceValue,
    getIndivisualServicePriceValue,
    getServicePriceLabel,
    getServiceEndDate,
    getProposalData,
    getProposalDetails,
    proposalId
}: {
    selectedTemplateType: string;
    handleSelectThemeTemplate: (template_type: string) => void;
    defaultColors: string[];
    addedColors: string[];
    selectedColor: any;
    appliedColor: any;
    showColorPicker: boolean;
    openColorPicker: () => void;
    handleColorChange: (e: any) => void;
    colorMode: string;
    setColorMode: (value: any) => void;
    handleAddNewColor: () => void;
    removeAddedColor: (e: any, color: string) => void;
    handleApplyColor: (color: string) => void;
    themeSteps: any;
    handleCurrentThemeStep: (step: any) => void;
    currentThemeStep: any;
    applyBgStyle: () => any;
    proposalData: any;
    proposalDetails: any;
    getEmbedUrl: any;
    handleThumbnailType: (type: string) => void;
    thumbnailType: string;
    getServicePriceValue: any;
    getIndivisualServicePriceValue: any;
    getServicePriceLabel: any;
    getServiceEndDate: any;
    getProposalData: any;
    getProposalDetails: any;
    proposalId: any;
}) {

    useEffect(() => {
        getProposalData(proposalId);
        getProposalDetails(proposalId);
    }, []);

    return (
        <div className="bg-[#F2F3F9] max-w-[80vw] mx-auto h-[78vh] m-3 rounded-[24px] p-4 flex items-center gap-4">
            <div className="bg-white w-[32%] h-full overflow-visible rounded-[20px] p-6">
                <div className="flex flex-col gap-2">
                    <span className="text-[15px] font-[500]">Theme</span>
                    <span className="text-[13px] text-[#525866] font-[350]">Review how your proposal and email will appear to the client before sending.</span>
                </div>
                <hr className="w-full border-[#E2E4E9] my-7" />
                <div>
                    <span className="text-[15px] font-[500]">Template</span>
                    <div className="flex justify-between gap-3 mt-3">
                        <div
                            onClick={() => handleSelectThemeTemplate('dotted_template')}
                            className={`relative flex items-center justify-center bg-[#F6F8FA] border-[1.5px] rounded-[10px] h-[135px] w-full px-5 py-10 cursor-pointer 
                                ${selectedTemplateType === 'dotted_template' ? 'border-[#4646E6]' : 'border-[#EAEEF1]'}`}
                        >
                            {selectedTemplateType === 'dotted_template' && <span className="absolute top-[-7px] right-[-7px] bg-[#4646E6] h-[14px] w-[14px] rounded-full flex items-center justify-center"><Check size={12} className="text-white" /></span>}
                            <div className="flex flex-col gap-[2px] items-center justify-center bg-white border border-[#E2E4E9] rounded-[8px] h-full w-full bg-[url('/assets/components/dotted-template.svg')] bg-no-repeat bg-center bg-cover">
                                <span className="bg-[#E2E4E9] h-[8px] w-[8px] rounded-full"></span>
                                <span className="bg-[#E2E4E9] h-[4px] w-[40px]"></span>
                                <span className="bg-[#E2E4E9] h-[3px] w-[17px] mt-[2px]"></span>
                                <span className="bg-[#E2E4E9] h-[3px] w-[17px]"></span>
                                <span className="bg-[#E2E4E9] h-[4px] w-[15px] mt-1 rounded-[8px]" style={{ backgroundColor: appliedColor }}></span>
                                <span className="bg-[#E2E4E9] h-[2px] w-[15px] mt-3"></span>
                            </div>
                        </div>
                        <div
                            onClick={() => handleSelectThemeTemplate('dashed_template')}
                            className={`relative flex items-center justify-center bg-[#F6F8FA] border-[1.5px] rounded-[10px] h-[135px] w-full px-5 py-10 cursor-pointer
                                ${selectedTemplateType === 'dashed_template' ? 'border-[#4646E6]' : 'border-[#EAEEF1]'}`}
                        >
                            {selectedTemplateType === 'dashed_template' && <span className="absolute top-[-7px] right-[-7px] bg-[#4646E6] h-[14px] w-[14px] rounded-full flex items-center justify-center"><Check size={12} className="text-white" /></span>}
                            <div className="flex items-center justify-center bg-white border border-[#E2E4E9] rounded-[8px] h-full w-full bg-[url('/assets/components/dashed-template.svg')] bg-no-repeat bg-center bg-cover">
                                <div className="flex flex-col gap-[2px] items-center justify-center bg-white border border-[#E2E4E9] rounded-[8px] h-full w-full bg-[url('/assets/components/dashed-template.svg')] bg-no-repeat bg-center bg-cover">
                                    <span className="bg-[#E2E4E9] h-[8px] w-[8px] rounded-full"></span>
                                    <span className="bg-[#E2E4E9] h-[4px] w-[40px]"></span>
                                    <span className="bg-[#E2E4E9] h-[3px] w-[17px] mt-[2px]"></span>
                                    <span className="bg-[#E2E4E9] h-[3px] w-[17px]"></span>
                                    <span className="bg-[#E2E4E9] h-[4px] w-[15px] mt-1 rounded-[8px]" style={{ backgroundColor: appliedColor }}></span>
                                    <span className="bg-[#E2E4E9] h-[2px] w-[15px] mt-3"></span>
                                </div>
                            </div>
                        </div>
                        <div
                            onClick={() => handleSelectThemeTemplate('gradient_template')}
                            className={`relative flex items-center justify-center bg-[#F6F8FA] border-[1.5px] rounded-[10px] h-[135px] w-full px-5 py-10 cursor-pointer
                                ${selectedTemplateType === 'gradient_template' ? 'border-[#4646E6]' : 'border-[#EAEEF1]'}`}
                        >
                            {selectedTemplateType === 'gradient_template' && <span className="absolute top-[-7px] right-[-7px] bg-[#4646E6] h-[14px] w-[14px] rounded-full flex items-center justify-center"><Check size={12} className="text-white" /></span>}
                            <div className="flex items-center justify-center bg-white border border-[#E2E4E9] rounded-[8px] h-full w-full">
                                <div className="flex flex-col gap-[2px] items-center justify-center bg-white border border-[#E2E4E9] rounded-[8px] h-full w-full bg-[url('/assets/components/dotted-template.svg')] bg-no-repeat bg-center bg-cover">
                                    <span className="bg-[#E2E4E9] h-[8px] w-[8px] rounded-full"></span>
                                    <span className="bg-[#E2E4E9] h-[4px] w-[40px]"></span>
                                    <span className="bg-[#E2E4E9] h-[3px] w-[17px] mt-[2px]"></span>
                                    <span className="bg-[#E2E4E9] h-[3px] w-[17px]"></span>
                                    <span className="bg-[#E2E4E9] h-[4px] w-[15px] mt-1 rounded-[8px]" style={{ backgroundColor: appliedColor }}></span>
                                    <span className="bg-[#E2E4E9] h-[2px] w-[15px] mt-3"></span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-5">
                    <span className="text-[15px] font-[500]">Color Theme</span>
                    <div className="flex items-center flex-wrap gap-2">
                        {defaultColors?.map((color, index) => (
                            <div
                                key={index}
                                className={`border-[1.5px] rounded-full p-[2px] cursor-pointer border-[#EAEEF1] hover:border-[#c3c6cc]`}
                                style={{
                                    borderColor: appliedColor === color ? color : ''
                                }}
                                onClick={(e) => handleApplyColor(color)}
                            >
                                <div className={`h-[36px] w-[36px] rounded-full border border-[#E2E4E9]`} style={{ backgroundColor: color }}></div>
                            </div>
                        ))}
                        <div className="h-[32px] border-r border-[#E2E4E9]"></div>
                        {addedColors?.map((addColor, addIndex) => (
                            <div
                                key={addIndex}
                                className={`relative border-[1.5px] rounded-full p-[2px] cursor-pointer`}
                                style={{
                                    borderColor: appliedColor === addColor ? addColor : '#EAEEF1'
                                }}
                                onClick={(e) => handleApplyColor(addColor)}
                            >
                                <span
                                    className="absolute top-[-3px] right-[-2px] border border-white flex items-center justify-center rounded-full bg-[#DF1C41] p-[2px]"
                                    onClick={(e) => removeAddedColor(e, addColor)}
                                ><X size={10} className="text-white" /></span>
                                <div className={`h-[36px] w-[36px] rounded-full border border-[#E2E4E9]`} style={{ backgroundColor: addColor }}></div>
                            </div>
                        ))}
                        <div className="relative">
                            {showColorPicker && (
                                <div className="absolute bottom-[44px] left-[10px] z-50 mt-2 p-3 bg-white rounded-xl shadow-xl">
                                    <HexColorPicker color={selectedColor} onChange={handleColorChange} />

                                    <div className="flex items-center gap-2 mt-3">
                                        <select
                                            value={colorMode}
                                            onChange={(e) => setColorMode(e.target.value)}
                                            className="border border-[#E2E4E9] rounded-md px-2 py-1 text-sm bg-white"
                                        >
                                            <option value="hex">Hex</option>
                                            <option value="rgb">RGB</option>
                                        </select>
                                        <input
                                            className="border border-[#E2E4E9] rounded-md px-2 py-1 text-sm flex-1"
                                            value={
                                                colorMode === "hex"
                                                    ? selectedColor.toUpperCase()
                                                    : `${hexToRgb(selectedColor).r}, ${hexToRgb(selectedColor).g}, ${hexToRgb(selectedColor).b}`
                                            }
                                            onChange={(e) => handleColorChange(e.target.value)}
                                        />
                                    </div>
                                    <div className="mt-2 flex w-full">
                                        <Button
                                            variant="primary"
                                            size='sm'
                                            className="w-full"
                                            onClick={handleAddNewColor}
                                        >
                                            Select
                                        </Button>
                                    </div>
                                </div>
                            )}
                            <div
                                onClick={openColorPicker}
                                className={`border border-[#EAEEF1] rounded-full p-[2px] cursor-pointer`}
                            >
                                <div className={`flex items-center justify-center h-[36px] w-[36px] rounded-full border border-[#EAEEF1] bg-[#E2E4E9] cursor-pointer`}>
                                    <Plus className="text-[#868C98]" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-white w-[68%] h-full overflow-hidden rounded-[20px]">
                <div className="flex justify-center gap-8 border-b border-[#E2E4E9] p-5 pb-0">
                    {themeSteps?.map((step: any, stepIndex: any) => (
                        <div
                            key={stepIndex}
                            className={`cursor-pointer text-[13px] h-full pb-3 ${currentThemeStep === step ? 'border-b-[2px] text-[#0A0D14] font-[450]' : 'text-[#525866]'}`}
                            onClick={() => handleCurrentThemeStep(step)}
                            style={{ borderColor: appliedColor }}
                        >
                            {step}
                        </div>
                    ))}
                </div>
                <div
                    className="w-full h-full"
                    style={applyBgStyle()}
                >
                    {currentThemeStep === 'Splash Screen' ?
                        <SplashScreenStep
                            proposalData={proposalData}
                            appliedColor={appliedColor}
                        />
                    :
                        <div className="p-4 flex gap-6">
                            <div className="w-[30%]">
                                <div className="flex items-center gap-2">
                                    {proposalDetails?.organization?.logo_url &&
                                        <img
                                            src={proposalDetails?.organization?.logo_url}
                                            alt="Organization Logo"
                                            className="w-12 h-12"
                                        />
                                    }
                                    <span className="text-[#101520] font-[450]">{proposalDetails?.organization?.organization_name}</span>
                                </div>
                                <div className="mt-5">
                                    <span className="text-[10px] text-[#868C98] font-[500]">LIST OF SIGNATORIES</span>
                                    {proposalDetails?.client?.client_contacts?.length > 0 &&
                                        <div className="border border-[#E2E4E9] rounded-[10px] p-4 bg-white mt-2 flex flex-col gap-2">
                                            {proposalDetails?.client?.client_contacts?.map((contact: any, index: number) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    <span className="bg-[#EFEFEF] text-[#525866] text-[11px] rounded-full h-[24px] w-[24px] flex items-center justify-center">{getFirstNameInitials(contact?.contact_name)}</span>
                                                    <span className="text-[11px] font-[500]">{contact?.contact_name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    }
                                </div>
                                <div className="mt-5">
                                    <span className="text-[10px] text-[#868C98] font-[500]">SENDER</span>
                                    <div className="border border-[#E2E4E9] rounded-[10px] p-4 bg-white mt-2 flex flex-col gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="bg-[#EFEFEF] text-[#525866] text-[11px] rounded-full h-[24px] w-[24px] flex items-center justify-center">{getFirstNameInitials(proposalDetails?.sent_by_user ? `${proposalDetails?.sent_by_user?.first_name} ${proposalDetails?.sent_by_user?.last_name}` : `${proposalData?.updated_by_user?.first_name} ${proposalData?.updated_by_user?.last_name}`)}</span>
                                            <span className="text-[11px] font-[450]">{proposalDetails?.sent_by_user ? `${proposalDetails?.sent_by_user?.first_name} ${proposalDetails?.sent_by_user?.last_name}` : `${proposalDetails?.updated_by_user?.first_name} ${proposalDetails?.updated_by_user?.last_name}`}</span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Mail size={14} className="text-[#868C98]" />
                                            <span className="text-[11px] text-[#525866] font-[350]">{proposalDetails?.sent_by_user ? proposalDetails?.sent_by_user?.email : proposalDetails?.updated_by_user?.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Phone size={14} className="text-[#868C98]" />
                                            <span className="text-[11px] text-[#525866] font-[350]">{proposalDetails?.sent_by_user ? proposalDetails?.sent_by_user?.phone || '--' : proposalDetails?.updated_by_user?.phone || '--'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 mt-3 ms-12">
                                    <span className="text-[#525866] text-[11px]">Powered by</span>
                                    <img
                                        src="/assets/login/sole-practice-logo.svg"
                                        alt="Logo"
                                        className="h-6"
                                    />
                                </div>
                            </div>
                            <div className="w-[70%]">
                                <div className="bg-white border border-[#E2E4E9] rounded-[10px] border-t-[10px] shadow-[0px_16px_32px_-12px_#585C5F1A]" style={{ borderTopColor: appliedColor }}>
                                    <div className="flex items-center justify-between px-4 py-6 border-b border-[#E2E4E9]">
                                        <span className="text-[13px] font-[450]">{proposalDetails?.message_from?.name}</span>
                                        <span className="text-[#525866] text-[11px]">Starting on {proposalDetails?.contract_start_type == "ON_SPECIFIC_DATE" ? proposalDetails?.contract_start_date ? format(proposalDetails?.contract_start_date, 'dd/MM/yyyy') : '--' : 'acceptance'}</span>
                                    </div>
                                    {currentThemeStep === 'Introduction' &&
                                        <IntroStep
                                            proposalDetails={proposalDetails}
                                            appliedColor={appliedColor}
                                            getEmbedUrl={getEmbedUrl}
                                            handleThumbnailType={handleThumbnailType}
                                            thumbnailType={thumbnailType}
                                        />
                                    }
                                    {currentThemeStep === 'Brochure' &&
                                        <BrochureStep
                                            proposalDetails={proposalDetails}
                                        />
                                    }
                                    {currentThemeStep === 'Services' &&
                                        <TempServicesStep
                                            proposalDetails={proposalDetails}
                                        />
                                    }
                                    {currentThemeStep === 'Pricing' &&
                                        <PricingStep
                                            proposalDetails={proposalDetails}
                                            getServicePriceValue={getServicePriceValue}
                                            getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                                            getServicePriceLabel={getServicePriceLabel}
                                            appliedColor={appliedColor}
                                            getServiceEndDate={getServiceEndDate}
                                        />

                                    }
                                    {currentThemeStep === 'Terms' &&
                                        <TermsStep
                                            proposalDetails={proposalDetails}
                                        />
                                    }
                                    {currentThemeStep === 'Next Step' &&
                                        <NextStep
                                            proposalDetails={proposalDetails}
                                        />
                                    }
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    );
}