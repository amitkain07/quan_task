import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../../../../../../libs/ui-components/src/components/ui/dialog";
import { Button } from "../../../../../../../libs/ui-components/src/components/ui/button";
import { Check } from "lucide-react";
import { useState } from "react";

export default function PlanList({
    handlePlanSelect,
    monthPlanList,
    yearlyPlanList,
    selectedPlan,
    setSelectedPlan,
    isYearlyPlan,
    setIsYearlyPlan
} : {
    handlePlanSelect: any,
    monthPlanList: any,
    yearlyPlanList: any
    selectedPlan: any,
    setSelectedPlan: any,
    isYearlyPlan: any,
    setIsYearlyPlan: any
}) {

    const [showFreeTrialModal, setShowFreeTrialModal] = useState(false);

    const onPlanSelect = (item: any) => {
        setSelectedPlan(item);
    }

    return (
        <>
            <Dialog open={showFreeTrialModal} onOpenChange={setShowFreeTrialModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                    </DialogHeader>
                        <div className="flex flex-col items-center">
                            <div className="bg-[#EFFAF6] rounded-[10px] p-[8px] mb-4">
                                <span className="rounded-[50%] bg-[#38C793]">
                                    <Check className="bg-[#38C793] text-[#fff] rounded-[50%] p-[2px]" size={14} />
                                </span>
                            </div>
                            <span className="text-[#0A0D14] font-[500]">Your Account Is Ready!</span>
                            <span className="text-[12px] text-[#525866]">You’re all set to start your free trial.</span>
                        </div>
                    <DialogDescription>
                    </DialogDescription>
                    <DialogFooter>
                        <DialogTrigger asChild>
                            <Button className="flex w-full bg-[#4646E6] hover:bg-[#4646E6]" onClick={() => setShowFreeTrialModal(false)}>Go to dashboard</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="bg-white p-6 flex flex-col items-center">
                <div className="flex items-center justify-center">
                    <div className="rounded-full border border-b-0 border-l-0 border-[#E2E4E9] p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                        <div className="p-2 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
                            <img
                                src="/assets/login/crown.svg"
                                alt="Industry icon"
                                className="h-4"
                            />
                        </div>
                    </div>
                </div>
                <div className="mt-3 flex flex-col gap-1 items-center">
                    <h1 className="text-[22px]">Choose Your Plan</h1>
                    <span className="text-[#4A505D] text-[14px] font-[300]">Select the plan that fits your practice. You can upgrade any time.</span>
                </div>

                <hr className="w-[50%] border-t border-gray-200 my-6" />
                <div className="w-[50%] mb-4 bg-[#F6F8FA] rounded-[10px] p-[4px] flex justify-between items-center">
                    <span onClick={() => setIsYearlyPlan(false)} className={`w-[50%] h-[32px] flex items-center justify-center rounded-[6px] cursor-pointer ${!isYearlyPlan ? 'bg-white shadow-[0px_2px_4px_0px_#1B1C1D05,0px_6px_10px_0px_#1B1C1D0F]' : ''}`}>Monthly</span>
                    <span onClick={() => setIsYearlyPlan(true)} className={`w-[50%] h-[32px] flex items-center justify-center rounded-[6px] cursor-pointer ${isYearlyPlan ? 'bg-white shadow-[0px_2px_4px_0px_#1B1C1D05,0px_6px_10px_0px_#1B1C1D0F]' : ''}`}>Yearly</span>
                </div>

                <div className="flex gap-2 bg-[#F8F9FF] p-[12px] rounded-[16px]">
                    {(isYearlyPlan ? yearlyPlanList : monthPlanList)?.map((item: any, index: number) => (
                        <div
                            key={index}
                            onClick={() => onPlanSelect(item)}
                            className={`bg-white flex flex-col rounded-[20px] p-[24px] min-w-fit w-[230px] border-[2px] cursor-pointer hover:border-[#4D4DFF] ${selectedPlan?.name === item?.name ? 'shadow-[0px_0px_0px_4px_#4D4DFF40] border-[#4D4DFF]' : 'border-[#fff]'}`}
                        >
                            <span>{item?.name}</span>
                            <span className="text-[#4D4DFF] text-[32px]">${item?.price}<span className="text-[#525866]">Per {`${isYearlyPlan ? 'Year' : 'Month'}`}</span></span>
                            <hr className="w-full border-t border-gray-200 my-4" />
                            <div>
                                {item?.key_features?.map((feature: any, index: number) => (
                                    <div key={index} className="flex items-center gap-2 leading-[2]">
                                        <Check color="#2D9F75" size={14} />
                                        <span className="text-[#0A0D14] text-[12px]">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex w-[50%] gap-2 mt-8">
                    <Button
                        variant={'outline'}
                        onClick={() => setShowFreeTrialModal(true)}
                    >
                        Start Free Trial
                    </Button>

                    <Button
                        onClick={handlePlanSelect}
                        className="w-full flex items-center justify-center gap-3 bg-[#5E3EF4] hover:bg-[#5E3EF4] text-white py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D] disabled:cursor-not-allowed"
                    >
                        Upgrade
                    </Button>
                </div>
            </div>
        </>
    );
}