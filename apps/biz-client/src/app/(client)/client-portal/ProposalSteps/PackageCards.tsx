import { Button } from "@spmfrontend/ui-components";
import { format } from "date-fns";
import { Check, Plus } from "lucide-react";

export const PackageCards = ({
    proposalDetails,
    packageCardList,
    getServicePriceLabel,
    getServiceEndDate,
    getServicePriceValue,
    getIndivisualServicePriceValue,
    handlePackageSelect,
    selectedPackage,
    getOptionalServices
}: {
    proposalDetails: any;
    packageCardList: any;
    getServicePriceLabel: any;
    getServiceEndDate: any;
    getServicePriceValue: any;
    getIndivisualServicePriceValue: any;
    handlePackageSelect: any;
    selectedPackage: any;
    getOptionalServices: any;
}) => {
    const getGroupedData = (servicesList: any) => {
        let groupByIdAndPriceType: any = {}
        servicesList?.filter((item: any) => !item?.is_optional)?.forEach((item: any) => {
            if (item?.price_type == 'INCLUDED') {
                if (groupByIdAndPriceType[`${item?.service_card_id}_FIXED`]) {
                    groupByIdAndPriceType[`${item?.service_card_id}_FIXED`].push(item);
                } else {
                    groupByIdAndPriceType[`${item?.service_card_id}_FIXED`] = [item];
                }
            } else if (['UNIT_PRICE', 'MINIMUM_PRICE', 'PRICE_RANGE'].includes(item?.price_type)) {
                if (groupByIdAndPriceType[`${item?.service_card_id}_VARIABLE`]) {
                    groupByIdAndPriceType[`${item?.service_card_id}_VARIABLE`].push(item);
                } else {
                    groupByIdAndPriceType[`${item?.service_card_id}_VARIABLE`] = [item];
                }
            } else {
                if (groupByIdAndPriceType[`${item?.service_card_id}_${item?.price_type}`]) {
                    groupByIdAndPriceType[`${item?.service_card_id}_${item?.price_type}`].push(item);
                } else {
                    groupByIdAndPriceType[`${item?.service_card_id}_${item?.price_type}`] = [item];
                }
            }
        });
        return groupByIdAndPriceType;
    }

    return (
        <div className={`grid gap-2 ${packageCardList?.length > 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {packageCardList?.map((card: any, idx: number) => (
                <div
                    key={idx}
                    className={`border border-[#E2E4E9] bg-white rounded-[10px] border-t-[8px] shadow-[0_10px_18px_#171e2526,0_0_1px_#171e254f] transform duration-500 hover:-translate-y-[15px] h-full
                    ${selectedPackage?.package_name === card?.package_name ? '-translate-y-[15px] border' : ''}`}
                    style={selectedPackage?.package_name === card?.package_name
                        ? {borderColor: proposalDetails?.proposal_theme_data?.theme_color,
                            borderTopColor: proposalDetails?.proposal_theme_data?.theme_color
                        } 
                        : {borderTopColor: proposalDetails?.proposal_theme_data?.theme_color}
                }
                    onClick={() => handlePackageSelect(card)}
                >
                    <div className="flex justify-between items-center">
                        <div className="text-[18px] font-[500] p-4">{card?.package_name}</div>
                        {proposalDetails?.engagement_data?.every((item: any) => item?.signed_at) ?
                        proposalDetails?.selected_package_name == card?.package_name && 
                        <div className="px-4 pb-4 border-b border-[#E2E4E9]">
                            <Button
                                variant="default"
                                style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color }}
                                className="w-[100%] my-4"
                                size="sm"
                            >
                                {selectedPackage?.package_name === card?.package_name ? 'Selected' : 'Select'}
                            </Button>
                        </div>
                        :
                        <div className="px-4 pb-4 border-b border-[#E2E4E9]">
                            <Button
                                variant="default"
                                style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color }}
                                className="w-[100%] my-4"
                                size="sm"
                            >
                                {selectedPackage?.package_name === card?.package_name ? 'Selected' : 'Select'}
                            </Button>
                        </div>
                        }
                    </div>
                    {getGroupedData(card?.services) && Object.keys(getGroupedData(card?.services)).map((cardId: any, idx: number) => (
                        <div key={idx} className="p-4">
                            <div className="bg-[#F2F3F9] p-3 mt-3 flex justify-between">
                                <div className="flex flex-col w-[50%]">
                                    <span className="font-[450]">{getServicePriceLabel(getGroupedData(card?.services)?.[cardId]?.[0])}</span>
                                    {getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_type === 'RECURRING' &&
                                        <span className="text-[12px] text-[#525866]">
                                            {`From ${(['ACCEPTANCE', 'PROPOSAL_START']?.includes(getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_on))
                                                ? 'acceptance'
                                                : getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_on === 'SPECIFIC_DATE'
                                                    ? `${(getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_start_date
                                                        ? format(getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_start_date, 'dd MMMM yyyy') : '')}, ${getGroupedData(card?.services)?.[cardId]?.[0]?.service_duration} times. Last bill: ${getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_start_date ?
                                                            format(getServiceEndDate(getGroupedData(card?.services)?.[cardId]?.[0]?.service_billing_start_date, getGroupedData(card?.services)?.[cardId]?.[0]?.service_duration, getGroupedData(card?.services)?.[cardId]?.[0]?.service_duration_type), 'dd MMMM yyyy') : ''}`
                                                    : 'until change required'}`
                                            }
                                        </span>
                                    }
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="font-[450]">{getServicePriceValue(getGroupedData(card?.services)?.[cardId])}</span>
                                </div>
                            </div>
                            {getGroupedData(card?.services)?.[cardId]?.map((service: any, serviceIdx: number) => (
                                <div key={`${idx}_${serviceIdx}`} className="mt-3">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2 w-[70%]">
                                            <span><Check size={14} color={proposalDetails?.proposal_theme_data?.theme_color} /></span>
                                            <span className="text-[14px] font-[400]">{service?.service_name}</span>
                                        </div>
                                        <span className="text-[13px]">{getIndivisualServicePriceValue(service)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                    {getOptionalServices(card?.services)?.length > 0 &&
                        <div className="p-4">
                            <div className="bg-[#F0F2FA]">
                                <div className="flex justify-between items-center border-b border-[#E2E4E9] p-4">
                                    <span>ADD-ONS</span>
                                    <span>Optional</span>
                                </div>
                                <div className="p-4">
                                    {getOptionalServices(card?.services)?.map((service: any, idx: number) => (
                                        <div key={idx} className="mt-2">
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-2 w-[70%]">
                                                    <span><Plus size={14} color={proposalDetails?.proposal_theme_data?.theme_color} /></span>
                                                    <span className="text-[14px] font-[400]">{service?.service_name}</span>
                                                </div>
                                                <span className="text-[13px]">{getIndivisualServicePriceValue(service)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    }
                </div>
            ))}
        </div>
    );
};