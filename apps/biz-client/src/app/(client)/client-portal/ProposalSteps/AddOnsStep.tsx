import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@spmfrontend/ui-components";
import { Minus, Plus } from "lucide-react";

export const AddOnsStep = ({
    proposalDetails,
    selectedPackage,
    getIndivisualServicePriceValue,
    handleSelectAddon,
    selectedAddon,
    previewMode
}: {
    proposalDetails: any;
    selectedPackage: any;
    getIndivisualServicePriceValue: any;
    handleSelectAddon: any;
    selectedAddon: any;
    previewMode: any;
}) => {

    return (
        <div className="p-4 h-[62vh] overflow-y-auto mb-2">
            <div className="border-b border-[#E2E4E9] w-full pb-2 text-[15px] font-[450]">
                <div className="w-full text-[15px] font-[450]">Add-ons</div>
                <div className="w-full text-[13px] font-[350]">Optional services to add to your agreement</div>
            </div>
            {(selectedPackage ? selectedPackage?.services?.filter((service: any) => service?.is_optional) : proposalDetails?.proposal_services?.filter((service: any) => service?.is_optional))?.map((service: any, idx: number) => (
                <div key={idx} className="border-b border-[#E2E4E9] py-4 px-2">
                    <div className="bg-[#F2F3F9] py-3 px-2 text-[14px] font-[500]">{service?.service_name}</div>
                    <div className="mt-4 ps-2">
                        <span className="font-[450]">Description:</span>
                        <p className="text-[#0A0D14] my-2 font-[350]" dangerouslySetInnerHTML={{ __html: service?.service?.description_html }}></p>
                    </div>
                    <div className="mt-4 ps-2">
                        <span className="font-[450]">Services Terms:</span>
                        <p className="text-[#0A0D14] my-2 font-[350]" dangerouslySetInnerHTML={{ __html: service?.service?.service_terms_html }}></p>
                    </div>
                    <div className="flex justify-end mt-2">
                        <div className="flex flex-col items-end gap-2">
                            {selectedAddon?.includes(service?.id) ?
                                <Button
                                    disabled={proposalDetails?.engagement_data?.every((item: any) => item?.signed_at) || previewMode}
                                    variant="default"
                                    style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                    onClick={() => handleSelectAddon(service, false)}
                                >
                                    <Minus size={16} />
                                    Remove
                                </Button>
                                :
                                previewMode ?
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="default"
                                                style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                                className="opacity-70"
                                            >
                                                <Plus size={16} />
                                                Add
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p className="text-[12px]">Adding a service not available in preview mode</p>
                                        </TooltipContent>
                                    </Tooltip>
                                :
                                <Button
                                    disabled={proposalDetails?.engagement_data?.every((item: any) => item?.signed_at) || previewMode}
                                    variant="default"
                                    style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                    onClick={() => handleSelectAddon(service, true)}
                                >
                                    <Plus size={16} />
                                    Add
                                </Button>
                            }
                            <span className="text-[13px]">{getIndivisualServicePriceValue(service)}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}