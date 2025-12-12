import { Button, Spinner } from "@spmfrontend/ui-components";

export default function TeamSizeStep({
    onNext,
    orgTeamSize,
    handleTeamSizeChange,
    teamSizeOptions,
    teamSizeLoading
}: {
    onNext: () => void;
    orgTeamSize: string | null;
    handleTeamSizeChange: (value: string) => void;
    teamSizeOptions: string[];
    teamSizeLoading: boolean

}) {
    return (
        <div className="bg-transparent p-8 flex flex-col items-center">
            <div className="flex items-center justify-center">
                <div className="rounded-full border border-b-0 border-l-0 border-[#E2E4E9] p-4 bg-[linear-gradient(180deg,rgba(228,229,231,0.48)_0%,rgba(247,248,248,0)_100%,rgba(228,229,231,0)_100%)] rotate-[310deg]">
                    <div className="p-3 rounded-[50%] bg-white border border-[#E2E4E9] rotate-[-310deg]">
                        <img
                            src="/assets/login/user.svg"
                            alt="Team icon"
                        />
                    </div>
                </div>
            </div>
            <div className="mt-3 flex flex-col gap-1 items-center">
                <h1 className="text-[22px]">Which industry Best Describes Your Practice?</h1>
                <span className="text-[#4A505D] text-[14px] font-[300]">Choose the industry that best represents your business</span>
            </div>

            <hr className="w-full border-t border-gray-200 my-6" />

            <div className="flex flex-col items-center justify-center flex-wrap bg-[#F9F9FF] p-4 rounded-xl">
                {/* <span className="font-[300]">You're on the Free Plan — supports 1 user</span> */}
                {/* <span className="font-[300]">Upgrade to add more team members.</span> */}
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                    {teamSizeOptions?.map((size, index) => (
                        <span
                            key={index}
                            className={`font-[400] text-[12px] p-[10px] border rounded-full border-[#E2E4E9] cursor-pointer hover:scale-[1.02] hover:shadow-[0_1px_4px_4px_#1018280D] hover:border-[#3f3fd1] hover:text-[#3f3fd1] ${orgTeamSize === size ? "bg-[#E2E2FF] text-[#5E3EF4] border-[#5E3EF4]" : ""
                                }`}
                            onClick={() => handleTeamSizeChange(size)}
                        >{size}</span>
                    ))}
                </div>
            </div>
            <Button
                disabled={teamSizeLoading}
                onClick={onNext}
                className="mt-8 w-full flex items-center justify-center gap-3 bg-[#5E3EF4] hover:bg-[#3f3fd1] text-white py-[10px] rounded-xl shadow-[0_1px_2px_0_#1018280D] disabled:cursor-not-allowed"
            >
                {teamSizeLoading && <Spinner />}
                Continue
            </Button>
        </div>
    );
}