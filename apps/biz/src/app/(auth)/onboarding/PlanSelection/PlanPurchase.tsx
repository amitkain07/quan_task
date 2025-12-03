import { Check, Pencil } from "lucide-react";
import { Label, LabelInput, RadioGroup, RadioGroupItem } from "@spmfrontend/ui-components";

export default function PlanPurchase({
    selectedPlan,
    isYearlyPlan
} : {
    selectedPlan: any
    isYearlyPlan: boolean
}) {

    return (
        <div className="bg-white p-6 flex flex-col items-center">
            <div className="flex items-center justify-center">
                    <div className="rounded-full border border-b-0 border-l-0 border-[#E2E4E9] p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                        <div className="p-2 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
                            <img
                                src="/assets/login/cards.svg"
                                alt="Industry icon"
                                className="h-4"
                            />
                        </div>
                    </div>
                </div>
                <div className="mt-3 flex flex-col gap-1 items-center">
                    <h1 className="text-[22px]">Enter Your Billing Details</h1>
                    <span className="text-[#4A505D] text-[14px] font-[300]">Enter your payment information to activate your plan and complete your account setup.</span>
                </div>

                <hr className="w-[50%] border-t border-gray-200 my-6" />

                <div className="w-full flex gap-2">
                    <div className="w-[50%]">
                        <div className="flex flex-col border border-[#EAEEF1] rounded-[20px] p-[16px]">
                            <div className="flex justify-between">
                                <span className="text-[16px] font-[550]">Plan Summary</span>
                                <span className="flex gap-1 items-center text-[#4646E6] cursor-pointer">Change Plan <Pencil size={14} /></span>
                            </div>
                            <div className="flex justify-between mt-3">
                                <span className="text-[14px] text-[#525866] font-[300]">Plan Selected</span>
                                <span>{selectedPlan?.name}</span>
                            </div>
                            <div className="flex justify-between mt-2">
                                <span className="text-[14px] text-[#525866] font-[300]">Billing cycle</span>
                                <span>{isYearlyPlan ? "Yearly" : "Monthly"}</span>
                            </div>
                            <div className="flex justify-between mt-2">
                                <span className="text-[14px] text-[#525866] font-[300]">Price</span>
                                <span>USD {selectedPlan?.price} / {isYearlyPlan ? "year" : "month"}</span>
                            </div>

                            <div className="flex items-center gap-2 mt-3">
                                <hr className="w-full border-t border-gray-200" />
                                <span className="uppercase text-[#868C98] text-[11px]">Includes</span>
                                <hr className="w-full border-t border-gray-200" />
                            </div>

                            <div>
                                {selectedPlan?.key_features?.map((feature: any, index: number) => (
                                    <div key={index} className="flex items-center gap-2 leading-[2]">
                                        <Check color="#2D9F75" size={14} />
                                        <span className="text-[#0A0D14] text-[12px]">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col border border-[#EAEEF1] rounded-[20px] p-[16px] mt-4">
                            <span className="font-[550] text-[16px]">Billing Information</span>

                            <div className="flex items-center gap-2 mt-3">
                                <hr className="w-full border-t border-gray-200" />
                                <span className="uppercase text-[#868C98] text-[11px]">Contact</span>
                                <hr className="w-full border-t border-gray-200" />
                            </div>

                            <div>
                                <LabelInput
                                    disabled
                                    value={""}
                                    id="billingName"
                                    placeholder="Enter your name"
                                    inputLabel="Billing Name"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    disabled
                                    value={""}
                                    id="comName"
                                    placeholder="Enter Company Name"
                                    inputLabel="Company Name"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    onChange={(e) => {}}
                                    value={""}
                                    id="taxNumber"
                                    placeholder="Enter your tax number"
                                    inputLabel="Tex Number (Optional)"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="flex items-center gap-2 mt-3">
                                <hr className="w-full border-t border-gray-200" />
                                <span className="uppercase text-[#868C98] text-[11px]">Address</span>
                                <hr className="w-full border-t border-gray-200" />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    onChange={(e) => {}}
                                    value={""}
                                    id="address"
                                    placeholder="Enter your address"
                                    inputLabel="Address"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    onChange={(e) => {}}
                                    value={""}
                                    id="city"
                                    placeholder="Enter your city"
                                    inputLabel="City"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    onChange={(e) => {}}
                                    value={""}
                                    id="state"
                                    placeholder="Enter your state/province"
                                    inputLabel="State/Province"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>

                            <div className="mt-3">
                                <LabelInput
                                    onChange={(e) => {}}
                                    value={""}
                                    id="postcode"
                                    placeholder="Enter your postal code"
                                    inputLabel="Postal Code"
                                    inputClassName="w-full"
                                    fieldClassName=""
                                    labelClassName=""
                                />
                            </div>
                        </div>
                    </div>
                    <div className="w-[50%] border border-[#EAEEF1] rounded-[20px] p-[16px]">
                        <span>Payment Method Input</span>

                        <div>
                            <RadioGroup defaultValue="active">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="active" id="active" />
                                    <Label htmlFor="active">Active</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="inactive" id="inactive" />
                                    <Label htmlFor="inactive">Inactive</Label>
                                </div>
                            </RadioGroup>
                        </div>
                    </div>
                </div>
        </div>
    )
}