import { Checkbox, Label, Switch } from "@spmfrontend/ui-components";
import { CreditCard } from "lucide-react";

export const PaymentStep = () => {
    return (
        <div className="bg-[#F2F3F9] max-w-[65rem] mx-auto h-[70vh] m-3 rounded-[24px] p-4">
            <div className="relative bg-white h-full overflow-auto rounded-[20px] p-6">
                <div className="border-b border-[#E2E4E9] flex flex-col gap-1 pb-5">
                    <h1 className="font-[500] text-[15px]">Payment options</h1>
                </div>
                <div className="mt-4 flex flex-col gap-1">
                    <span className="text-[13px] font-[450]">How your client can pay</span>
                    <span className="text-[13px] text-[#525866] font-[350]">Only available payment methods will be shown to the client.</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <div className="p-4 border border-[#E2E4E9] rounded-[14px] w-full">
                        <div className="flex items-center justify-between">
                            <div className="bg-[#6366F3] rounded-[14px] w-[36px] h-[36px] flex items-center justify-center">
                                <span className="text-white font-[800] text-[18px]">S</span>
                            </div>
                            <Checkbox id="payment_type" />
                        </div>
                        <div className="flex flex-col gap-1 my-4">
                            <span className="text-[13px] font-[500]">Pay with Sripe</span>
                            <span className="text-[#525866] text-[13px] font-[350]">Secure checkout powered by Stripe</span>
                        </div>
                    </div>
                    <div className="p-4 border border-[#E2E4E9] rounded-[14px] w-full">
                        <div className="flex items-center justify-between">
                            <div className="bg-[#EBF1FF] rounded-[14px] w-[36px] h-[36px] flex items-center justify-center">
                                <CreditCard size={20} color="#6366F3" />
                            </div>
                            <Checkbox id="payment_type" />
                        </div>
                        <div className="flex flex-col gap-1 my-4">
                            <span className="text-[13px] font-[500]">Direct Debit</span>
                            <span className="text-[#525866] text-[13px] font-[350]">Automatically collected from your client’s bank account</span>
                        </div>
                    </div>
                </div>
                <div>
                    <div className="flex items-center justify-center gap-1 my-[4rem]">
                        <span className="text-[#525866] text-[12px]">Payments securely processed by</span>
                        <span>
                            <img
                                src="/assets/components/stripe-logo.svg"
                                alt="Stripe Logo"
                                className="w-16 h-6"
                            />
                        </span>
                    </div>
                </div>
                <div className="flex flex-col gap-3 absolute bottom-[3rem]">
                    <div className="text-[13px] font-[450]">Payment requirement</div>
                    <div className="flex items-center gap-2">
                        <Switch id="payment_requirement" />
                        <Label htmlFor="payment_requirement" className="text-[13px] text-[#525866] font-[350] cursor-pointer">Payment details required to accept the agreement</Label>
                    </div>
                </div>
            </div>
        </div>
    );
};