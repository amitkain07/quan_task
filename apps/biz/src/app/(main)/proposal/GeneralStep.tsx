import { Input, Label, LabelInput, SearchableSelect, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue, Switch } from "@spmfrontend/ui-components";
import { FileText, UserRound } from "lucide-react";

export default function GeneralStep({
    proposalTrigger,
    proposalTriggerType,
    contractLengthOptions,
}: {
    proposalTrigger: any
    proposalTriggerType: any
    contractLengthOptions: any
}) {
    return (
        <div className="bg-[#F2F3F9] max-w-[65rem] mx-auto h-[78vh] m-3 rounded-[24px] p-4">
                <div className="bg-white h-full overflow-auto rounded-[20px] p-6">
                    <div className="flex items-center gap-4 bg-[radial-gradient(86.07%_185.2%_at_8.64%_0%,#E5E0FF_0%,#F5F4FF_77.53%)] rounded-[16px] p-4">
                        <img
                            src='/assets/components/first-proposal.svg'
                            alt="First Proposal"
                        />
                        <div>
                            <h1 className="font-[500] text-[16px]">Creating your first proposal</h1>
                            <span className="text-[#525866] text-[14px]">Use the sections on the left to customize and tailor your proposal's contents. You can preview what your client will see on the right.</span>
                        </div>
                    </div>

                    <div className="mt-4 p-6 border border-[#E2E4E9] rounded-[12px]">
                        <div className="flex gap-2 items-center border-b border-[#E2E4E9] pb-4">
                            <FileText size={16} />
                            <h1 className="font-[500]">Proposal Overview</h1>
                        </div>
                        <div className="py-4">
                            <LabelInput
                                onChange={() => { }}
                                value={''}
                                id="proposal_name"
                                placeholder="Enter proposal name"
                                inputLabel="Proposal Name"
                                showDescription={true}
                                inputDescription="Not visible to clients."
                                inputClassName="w-full"
                                fieldClassName=""
                                labelClassName="text-[14px]"
                            />
                            <div className="mt-5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Switch id="auto-expires" />
                                    <div className="flex flex-col">
                                        <Label className="text-[14px]" htmlFor="auto-expires">Proposal auto-expires</Label>
                                        <span className="text-sm text-[#525866]">Will be marked Lost if not signed by expiry.</span>
                                    </div>
                                </div>
                                <div className="relative">
                                    <Input
                                        type="text"
                                        // onChange={() => {}}
                                        // value={''}
                                        placeholder="0"
                                        className="w-[80px] pe-[3rem]"
                                    />
                                    <span className="absolute text-sm top-[11px] right-2 text-[#525866]">Days</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 p-6 border border-[#E2E4E9] rounded-[12px]">
                        <div className="flex gap-2 items-center border-b border-[#E2E4E9] pb-4">
                            <UserRound size={16} />
                            <h1 className="font-[500]">Client & Duration</h1>
                        </div>

                        <div className="mt-4">
                            <Label className="text-[14px] mb-2">Client</Label>
                            <div className="mt-1">
                                <SearchableSelect
                                    options={[]}
                                    // value={onboardingFormData.country}
                                    onValueChange={() => {}}
                                    placeholder="Select your country"
                                    selectClassName={`w-full`}
                                    emptyOptionsMessage="No Clients found."
                                />
                            </div>
                        </div>

                        <div className="mt-4 flex items-center rounded-[10px] bg-[#F5F5F5] h-[40px] border border-[#E5E5E5] w-fit">
                            <span
                                className={`cursor-pointer border px-3 rounded-[10px] h-full flex items-center ${proposalTriggerType === 'accept' ? 'border-[#4D4DFF] bg-white text-[#4D4DFF]' : 'border-transparent hover:border-[#e4e5e7]'}`}
                                onClick={() => proposalTrigger('accept')}
                            >On Acceptance</span>
                            <span
                                className={`cursor-pointer border px-3 rounded-[10px] h-full flex items-center ${proposalTriggerType === 'date' ? 'border-[#4D4DFF] bg-white text-[#4D4DFF]' : 'border-transparent hover:border-[#e4e5e7]'}`}
                                onClick={() => proposalTrigger('date')}
                            >On Specific Date</span>
                        </div>

                        <div className="mt-4 flex flex-col gap-1">
                            <Label className="text-[14px]">Contract length</Label>
                            <span className="text-sm text-[#525866] mb-1">Duration of this contract</span>
                            <Select>
                                <SelectTrigger className="w-full h-[40px] rounded-[10px] data-[state=open]:shadow-[0px_0px_0px_4px_#4D4DFF33] data-[state=open]:border-[#4D4DFF]">
                                    <SelectValue placeholder="Select contact length" />
                                </SelectTrigger>
                                <SelectContent className="border-[#E2E4E9] rounded-[16px]">
                                    <SelectGroup className="list">
                                        {contractLengthOptions?.map((item: any, index: number) => ( 
                                            <SelectItem key={index} className="h-10" value={item?.value}>{item?.label} </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="mt-4 relative w-[50%]">
                            <LabelInput
                                onChange={() => { }}
                                value={''}
                                id="contract_length"
                                placeholder="Enter number of month"
                                inputLabel="Minimum number of month"
                                inputClassName="w-full pe-[3rem]"
                                fieldClassName=""
                                labelClassName="text-[14px]"
                            />
                            <span className="absolute top-[2.4rem] right-3">Month</span>
                        </div>
                    </div>
                </div>
            </div>
    )
}