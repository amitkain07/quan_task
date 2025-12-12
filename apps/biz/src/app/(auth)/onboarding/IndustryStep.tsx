import { Button, Spinner } from "@spmfrontend/ui-components";

export default function IndustryStep({
    onNext,
    skipStep,
    orgIndustryType,
    handleIndustryTypeChange,
    industryTypes,
    industryLoading
} : {
    onNext: () => void;
    skipStep: any
    orgIndustryType: string | null;
    handleIndustryTypeChange: (value: string) => void;
    industryTypes: string[];
    industryLoading: boolean

}) {
    return (
        <div className="bg-transparent p-8 flex flex-col items-center">
            <div className="flex items-center justify-center">
                <div className="rounded-full border border-b-0 border-l-0 border-[#E2E4E9] p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                    <div className="p-3 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
                        <img
                            src="/assets/login/building.svg"
                            alt="Industry icon"
                        />
                    </div>
                </div>
            </div>
            <div className="mt-3 flex flex-col gap-1 items-center">
                <h1 className="text-[22px]">Which industry Best Describes Your Practice?</h1>
                <span className="text-[#4A505D] text-[14px] font-[300]">Choose the industry that best represents your business</span>
            </div>

            <hr className="w-full border-t border-gray-200 my-6" />

            <div className="flex gap-2 items-center justify-center flex-wrap">
                {industryTypes?.map((industryType, index) => (
                    <span
                        key={index}
                        className={`font-[400] text-[12px] p-[10px] border rounded-full border-[#E2E4E9] cursor-pointer hover:scale-[1.02] hover:shadow-[0_1px_4px_4px_#1018280D] hover:border-[#3f3fd1] hover:text-[#3f3fd1] ${orgIndustryType === industryType ? 'bg-[#E2E2FF] text-[#5E3EF4] border-[#5E3EF4]' : ''}`}
                        onClick={() => handleIndustryTypeChange(industryType)}
                    >
                        {industryType}
                    </span>
                ))}
            </div>

            <div className="flex w-full gap-2 mt-8">
                <Button
                    className="hover:scale-[1.02] hover:text-[#3f3fd1] hover:border-[#3f3fd1] active:scale-[0.98]"
                    variant={'outline'}
                    onClick={skipStep}
                >
                    Skip For Now
                </Button>

                <Button
                    disabled={industryLoading}
                    onClick={onNext}
                    className="w-full flex items-center justify-center gap-3 bg-[#5E3EF4] hover:bg-[#3f3fd1] text-white py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D] disabled:cursor-not-allowed active:scale-[0.98]"
                >
                    {industryLoading && <Spinner />}
                    Continue
                </Button>
            </div>
        </div>
    );
}