import { formatUSD } from "@/lib/utils";
import { Button } from "@spmfrontend/ui-components";
import { Check } from "lucide-react";

export const PaymentStep = ({
    proposalDetails,
    handlePayment
}: {
    proposalDetails: any;
    handlePayment: any;
}) => {

    return (
        <div className="p-4 h-[62vh] overflow-y-auto mb-2 relative">
            <div className="flex items-start justify-between p-4 border border-[#E2E4E9] rounded-[10px]">
                <div className="flex flex-col">
                    <span className="font-[450]">Payable Amount</span>
                    <span className="text-[12px] text-[#525866]">excluding all taxes</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-[20px]">{formatUSD(proposalDetails?.on_acceptance_amount || 0)}</span>
                    {proposalDetails?.payment_status != 'paid' ?
                        <Button
                            variant="primary"
                            onClick={() => handlePayment()}
                            size='sm'
                        >
                            Pay Now
                        </Button>
                    :
                        <div className="flex items-center justify-center gap-1">
                            <Check size={18} color="green" strokeWidth={4} />
                            <span className="text-[green]">Paid</span>
                        </div>
                    }
                </div>
            </div>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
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
    )
}