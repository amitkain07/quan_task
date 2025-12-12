import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, Button, Spinner } from "@spmfrontend/ui-components";
import { ArrowRight, Check } from "lucide-react";

export default function PlanList({
    handlePlanSelect,
    planList,
    selectedPlan,
    setSelectedPlan,
    isYearlyPlan,
    setIsYearlyPlan,
    showFreeTrialModal,
    setShowFreeTrialModal,
    startFreeTrial,
    freeTrialLoading,
    startWithFreeTrial
} : {
    handlePlanSelect: any,
    planList: any,
    selectedPlan: any,
    setSelectedPlan: any,
    isYearlyPlan: any,
    setIsYearlyPlan: any
    showFreeTrialModal: any,
    setShowFreeTrialModal: any,
    startFreeTrial: any
    freeTrialLoading: any
    startWithFreeTrial: any
}) {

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
                            <Button className="flex w-full bg-[#4646E6] hover:bg-[#3f3fd1] active:scale-[0.98] rounded-[10px]" onClick={() => startWithFreeTrial()}>Go to dashboard</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="bg-transparent p-6 flex flex-col items-center">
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
                    <span onClick={() => setIsYearlyPlan(false)} className={`w-[50%] h-[32px] flex items-center justify-center rounded-[6px] cursor-pointer hover:shadow-[0px_2px_4px_0px_#1B1C1D05,0px_6px_10px_0px_#1B1C1D0F] duration-200 ${!isYearlyPlan ? 'bg-white shadow-[0px_2px_4px_0px_#1B1C1D05,0px_6px_10px_0px_#1B1C1D0F]' : ''}`}>Monthly</span>
                    <span onClick={() => setIsYearlyPlan(true)} className={`w-[50%] h-[32px] flex items-center justify-center rounded-[6px] cursor-pointer hover:shadow-[0px_2px_4px_0px_#1B1C1D05,0px_6px_10px_0px_#1B1C1D0F] duration-200 ${isYearlyPlan ? 'bg-white shadow-[0px_2px_4px_0px_#1B1C1D05,0px_6px_10px_0px_#1B1C1D0F]' : ''}`}>Yearly</span>
                </div>

                <div className="flex gap-2 justify-around items-start bg-[#F8F9FF] p-[14px] rounded-[16px]">
                    {planList?.map((item: any, index: number) => (
                        <div
                            key={index}
                            onClick={() => onPlanSelect(item)}
                            className={`bg-white flex flex-col rounded-[20px] px-[14px] py-[10px] min-w-fit w-[230px] border-[2px] cursor-pointer hover:border-[#4D4DFF] hover:scale-[1.02] duration-200 ${selectedPlan?.name === item?.name ? 'shadow-[0px_0px_0px_4px_#4D4DFF40] border-[#4D4DFF]' : 'border-[#fff]'}`}
                        >
                            <span>{item?.name}</span>
                            <span className="text-[#4D4DFF] text-[32px]">${isYearlyPlan ? item?.amount_yearly : item?.amount_monthly}<span className="text-[#525866]">Per {`${isYearlyPlan ? 'Year' : 'Month'}`}</span></span>
                            <Button disabled={freeTrialLoading?.[item?.id]} onClick={() => startFreeTrial(item, isYearlyPlan)} className="h-[36px] bg-[#4D4DFF] rounded-[10px] hover:bg-[#3f3fd1] flex items-center justify-center active:scale-[0.98] group">
                                Free Trial
                                {   freeTrialLoading?.[item?.id] ? <Spinner/>
                                :
                                    <span className="transform transition-transform duration-300 ease-out -translate-x-1 group-hover:translate-x-0 opacity-80 group-hover:opacity-100">
                                        <ArrowRight size={14} />
                                    </span>
                                }
                            </Button>
                            <span className="mt-2 text-[12px] text-[#707172]">30 Day Trial. No credit card required</span>
                            <hr className="w-full border-t border-gray-200 my-4" />
                            <div>
                                {item?.plan_data?.key_features?.map((feature: any, index: number) => (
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
                    {/* <Button
                        variant={'outline'}
                        onClick={() => setShowFreeTrialModal(true)}
                    >
                        Start Free Trial
                    </Button> */}

                    <Button
                        onClick={handlePlanSelect}
                        className="w-full flex items-center justify-center gap-3 bg-[#4D4DFF] hover:bg-[#3f3fd1] text-white py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D] disabled:cursor-not-allowed"
                    >
                        Upgrade
                    </Button>
                </div>
            </div>
        </>
    );
}