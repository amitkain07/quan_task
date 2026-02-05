import { Checkbox, Label, Switch } from "@spmfrontend/ui-components";
import { Landmark } from "lucide-react";

export const PaymentStep = ({
    payData,
    handlePaymentData,
    stripeData,
    stripeConnectLoading
}: {
    payData: any;
    handlePaymentData: any;
    stripeData: any;
    stripeConnectLoading: any;
}) => {
    return (
        <div className="bg-[#F2F3F9] max-w-[65rem] mx-auto h-[70vh] m-3 rounded-[24px] p-4">
            <div className="bg-white h-full overflow-auto rounded-[20px] p-6 relative">
                <div className="border-b border-[#E2E4E9] flex flex-col gap-1 pb-5">
                    <h1 className="font-[500] text-[15px]">Payment options</h1>
                </div>
                <div className="flex flex-col gap-3 py-4">
                    <div className="text-[13px] font-[450]">Payment requirement</div>
                    <div className="flex items-center gap-2">
                        <Switch checked={payData.payment_required} onCheckedChange={(checked) => handlePaymentData(checked, 'payment_required')}id="payment_required"  />
                        <Label htmlFor="payment_required" className="text-[13px] text-[#525866] font-[350] cursor-pointer">Payment details required to accept the agreement</Label>
                    </div>
                </div>
                {payData.payment_required &&
                    <>
                        <div className="mt-4 flex flex-col gap-1">
                            <span className="text-[13px] font-[450]">How your client can pay</span>
                            <span className="text-[13px] text-[#525866] font-[350]">Only available payment methods will be shown to the client.</span>
                        </div>
                        <div className={`mt-3 flex items-center gap-2`}>
                            <div onClick={() => handlePaymentData('stripe', 'pay_method')} className={`p-4 border border-[#E2E4E9] rounded-[14px] w-full cursor-pointer ${payData.pay_method === 'stripe' ? 'border border-[#6366F3]' : ''}`}>
                                <div className="flex items-center justify-between">
                                    <div className="bg-[#6366F3] rounded-[14px] w-[36px] h-[36px] flex items-center justify-center">
                                        <span className="text-white font-[800] text-[18px]">S</span>
                                    </div>
                                    <Checkbox
                                        onClick={() => handlePaymentData('stripe', 'pay_method')}
                                        checked={payData.pay_method === 'stripe'}
                                        id="pay_method"
                                    />
                                </div>
                                <div className="flex flex-col gap-1 my-4">
                                    <span className="text-[13px] font-[500]">Pay with Stripe</span>
                                    <span className="text-[#525866] text-[13px] font-[350]">Secure checkout powered by Stripe</span>
                                </div>
                            </div>
                            {/* <div className="p-4 border border-[#E2E4E9] rounded-[14px] w-full">
                                <div className="flex items-center justify-between">
                                    <div className="bg-[#EBF1FF] rounded-[14px] w-[36px] h-[36px] flex items-center justify-center">
                                        <CreditCard size={20} color="#6366F3" />
                                    </div>
                                    <Checkbox
                                        onClick={() => handlePaymentData('manual', 'pay_method')}
                                        checked={payData.pay_method === 'manual'}
                                        id="pay_method"
                                    />
                                </div>
                                <div className="flex flex-col gap-1 my-4">
                                    <span className="text-[13px] font-[500]">Direct Debit</span>
                                    <span className="text-[#525866] text-[13px] font-[350]">Automatically collected from your client’s bank account</span>
                                </div>
                            </div> */}
                        </div>
                    </>
                }
                {stripeData && stripeData?.bank_accounts && payData.payment_required && payData.pay_method === 'stripe' && !stripeConnectLoading &&
                    <div className="mt-4">
                        <div className="font-[450] text-[13px] mb-2">Payout Details</div>
                        <div className="p-4 border border-[#E2E4E9] rounded-[10px]">
                            <div className="flex items-center gap-2">
                                <span className="bg-[lightgray] p-[6px] rounded-[4px]">
                                    <Landmark size={16} color="gray" strokeWidth={3} />
                                </span>
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-1">
                                        <span>{stripeData?.bank_accounts?.bank_name}</span>
                                        <span className="bg-[#E2E4E9] px-[6px] py-[1px] rounded-[4px]">{stripeData?.bank_accounts?.currency?.toUpperCase()}</span>
                                        <span className="bg-[#56ee5678] text-[#066906] px-[6px] py-[1px] rounded-[4px]">Connected</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span>{stripeData?.bank_accounts?.routing_number}</span>
                                        <span className="text-center">**** {stripeData?.bank_accounts?.last4}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                }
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
            </div>
        </div>
    );
};