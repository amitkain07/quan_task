"use client";

import { formatUSD } from "@/lib/utils";
import { format } from "date-fns";
import { Check } from "lucide-react";

export const PricingStep = ({
    proposalDetails,
    getServicePriceValue,
    getIndivisualServicePriceValue,
    getServiceDiscount,
    getServicePriceLabel,
    appliedColor,
    getServiceEndDate,
    selectedPackage,
    selectedAddon,
    getMinimumPrice,
    getDepositAmount,
    getTotalDiscount,
    getOffedMinimumPrice,
    getOneOffAcceptanceBills,
    getDepositAcceptanceBills,
    getReccAcceptanceBills
}: {
    proposalDetails: any;
    getServicePriceValue: any;
    getIndivisualServicePriceValue: any;
    getServiceDiscount: any;
    getServicePriceLabel: any;
    appliedColor: string;
    getServiceEndDate: any;
    selectedPackage: any;
    selectedAddon: any;
    getMinimumPrice: any;
    getDepositAmount: any;
    getTotalDiscount: any;
    getOffedMinimumPrice: any;
    getOneOffAcceptanceBills: any;
    getDepositAcceptanceBills: any;
    getReccAcceptanceBills: any;
}) => {

    let groupByIdAndPriceType: any = {};
    let validServices: any = [];
    if (selectedPackage && selectedPackage?.services?.length > 0) {
        validServices = selectedPackage?.services?.filter((service: any) => !service?.is_optional);
        let addOnServices = selectedPackage?.services?.filter((service: any) => selectedAddon?.includes(service?.id)) || [];
        validServices = [...validServices, ...addOnServices];
    } else {
        validServices = proposalDetails?.proposal_services?.filter((service: any) => !service?.is_optional);
    }
    validServices?.forEach((item: any) => {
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
    })

    return (
        <div className="p-4 h-[62vh] overflow-y-auto mb-2">
            <div className="border-b border-[#E2E4E9] w-full pb-2 text-[15px] font-[450]">Pricing</div>
            {groupByIdAndPriceType && Object.keys(groupByIdAndPriceType).map((cardId: any, idx: number) => (
                <div key={idx}>
                    <div className="bg-[#F2F3F9] p-3 mt-3 flex justify-between">
                        <div className="flex flex-col w-[50%]">
                            <span className="font-[450]">{getServicePriceLabel(groupByIdAndPriceType?.[cardId]?.[0])}</span>
                            {groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_type === 'RECURRING' &&
                                <span className="text-[12px] text-[#525866]">
                                    {`From ${(['ACCEPTANCE', 'PROPOSAL_START']?.includes(groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_on))
                                        ? 'acceptance'
                                        : groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_on === 'SPECIFIC_DATE'
                                            ? `${(groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_start_date
                                                ? format(groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_start_date, 'dd MMMM yyyy') : '')}, ${groupByIdAndPriceType?.[cardId]?.[0]?.service_duration} times. Last bill: ${groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_start_date ?
                                                    format(getServiceEndDate(groupByIdAndPriceType?.[cardId]?.[0]?.service_billing_start_date, groupByIdAndPriceType?.[cardId]?.[0]?.service_duration, groupByIdAndPriceType?.[cardId]?.[0]?.service_duration_type), 'dd MMMM yyyy') : ''}`
                                            : 'until change required'}`
                                    }
                                </span>
                            }
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="font-[450]">{getServicePriceValue(groupByIdAndPriceType?.[cardId])}</span>
                            <span className="text-[12px] text-[#525866]">{`ex ${groupByIdAndPriceType?.[cardId]?.[0]?.tax_rate_enabled ? groupByIdAndPriceType?.[cardId]?.[0]?.tax_rate : '$0'} in taxes`}</span>
                        </div>
                    </div>
                    {groupByIdAndPriceType?.[cardId]?.map((service: any, serviceIdx: number) => (
                        <div key={`${idx}_${serviceIdx}`} className="mt-3">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 w-[70%]">
                                    <span><Check size={14} color={appliedColor} /></span>
                                    <span className="text-[14px] font-[400]">{service?.service_name}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    {service?.discount > 0 && <span className="text-[13px] border border-[#FE9A9A] text-[#DD2222] rounded-full px-3">{getServiceDiscount(service)}</span>}
                                    <span className="text-[13px]">{getIndivisualServicePriceValue(service)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
            <hr className="my-8 border-[#E2E4E9]" />
            <div>
                <div className="flex items-center justify-between">
                    <span className="text-[18px] font-[500]">Minimum price</span>
                    <div className="flex items-center gap-2">
                        {validServices?.some((service: any) => service?.discount > 0) && <span className="text-[13px] border border-[#FE9A9A] text-[#DD2222] rounded-full px-3">{`Save ${formatUSD(getTotalDiscount(validServices))}`}</span>}
                        {validServices?.some((service: any) => service?.discount > 0) ?
                            <div className="flex items-center gap-3">
                                <span className="text-[13px] font-[350] text-[#7B7D85] line-through">{formatUSD(getMinimumPrice(validServices))}</span>
                                <span className="text-[16px] font-[500]">{formatUSD(getOffedMinimumPrice(validServices))}</span>
                            </div>
                            :
                            <span className="text-[16px] font-[500]">{formatUSD(getMinimumPrice(validServices))}</span>
                        }
                    </div>
                </div>
                {/* <div className="flex items-center justify-between mt-2">
                    <span className="text-[15px] font-[600] text-[#7B7D85]">Deposit</span>
                    <span className="text-[14px] font-[500] text-[#7B7D85]">${getDepositAmount(validServices)}</span>
                </div> */}
                <div className="mt-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 cursor-pointer">
                            <span className="font-[500]">Payable On Acceptance</span>
                            <span className="text-[13px] italic text-[#525866]">(Excluding tax)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[13px] text-[#868C98] font-[600]">(minimum)</span>
                            <span className="font-[600]">{`${formatUSD(getDepositAcceptanceBills(validServices) + getOneOffAcceptanceBills(validServices))}`}</span>
                        </div>
                    </div>
                    <div className="ms-8 mt-2">
                        <ul className="list-disc">
                            <li>
                                <div className="flex items-center justify-between">
                                    <div className="text-[13px] text-[#525866]">One-off services billed on proposal acceptance date</div>
                                    <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`${formatUSD(getOneOffAcceptanceBills(validServices))}`}</div>
                                </div>
                            </li>
                            <li className="mt-1">
                                <div className="flex items-center justify-between">
                                    <div className="text-[13px] text-[#525866]">Deposits billed on proposal acceptance date</div>
                                    <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`${formatUSD(getDepositAcceptanceBills(validServices))}`}</div>
                                </div>
                            </li>
                            {/* <li className="mt-1">
                                <div className="flex items-center justify-between">
                                    <div className="text-[13px] text-[#525866]">First cycle of recurring services starting on proposal acceptance</div>
                                    <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`${formatUSD(getReccAcceptanceBills(validServices))}`}</div>
                                </div>
                            </li> */}
                        </ul>
                    </div>
                </div>
                <div className="mt-4 text-[12px] text-[#7B7D85]">Minimum price exclude prices charged per unit and use the minimum values of price ranges.</div>
            </div>
        </div>
    )
}