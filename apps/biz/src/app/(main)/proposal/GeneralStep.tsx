"use client";

import { CustomCalender, Input, Label, LabelInput, SearchableSelect, Switch } from "@spmfrontend/ui-components";
import { format } from "date-fns";
import { FileText, UserRound } from "lucide-react";
import { ClientSearchSelect } from "./ClientSearchSelect";

export default function GeneralStep({
    generalData,
    generalDataError,
    proposalTrigger,
    proposalTriggerType,
    contractLengthOptions,
    shortcuts,
    proposalStartDate,
    handleStartDateChange,
    handleGeneralDataChange,
    handleApplySelectedDate,
    handleCancelSelectedDate,
    handleCustomLength,
    calendarOpen,
    setCalendarOpen,
    handleAddClientDrawer,
    handlePlatformModal,
    internalClientOptions,
    xeroClientOptions,
    hubspotClientOptions,
    handleClientSelect,
    onXeroValueChange,
    onHubspotValueChange
}: {
    generalData: any;
    generalDataError: any;
    proposalTrigger: any;
    proposalTriggerType: any;
    contractLengthOptions: any;
    shortcuts: any;
    proposalStartDate: any;
    handleStartDateChange: any;
    handleGeneralDataChange: any;
    handleApplySelectedDate: any;
    handleCancelSelectedDate: any;
    handleCustomLength: any;
    calendarOpen: any;
    setCalendarOpen: any;
    handleAddClientDrawer: any;
    handlePlatformModal: any;
    internalClientOptions: any;
    xeroClientOptions: any;
    hubspotClientOptions: any;
    handleClientSelect: any;
    onXeroValueChange: any;
    onHubspotValueChange: any;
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
                    <div className="pt-4">
                        <LabelInput
                            onChange={(e) => handleGeneralDataChange(e?.target?.value, 'proposal_name')}
                            value={generalData?.proposal_name}
                            id="proposal_name"
                            placeholder="Enter proposal name"
                            inputLabel="Proposal Name"
                            showDescription={true}
                            inputDescription="Not visible to clients."
                            inputClassName={`w-full ${generalDataError?.proposal_name?.error ? "border-[#DF1C41]" : ""}`}
                            fieldClassName=""
                            labelClassName="text-[14px]"
                        />
                        {generalDataError?.proposal_name.error && <span className="text-[#DF1C41] text-[12px]">{generalDataError?.proposal_name?.message}</span>}
                        <div className="mt-5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Switch id="is_auto_expire" onCheckedChange={(e) => handleGeneralDataChange(e, 'is_auto_expire')} checked={generalData?.is_auto_expire} />
                                <div className="flex flex-col">
                                    <Label className="text-[14px]" htmlFor="is_auto_expire">Proposal auto-expires</Label>
                                    <span className="text-sm text-[#525866]">Will be marked Lost if not signed by expiry.</span>
                                </div>
                            </div>
                            {generalData?.is_auto_expire && 
                                <div className="relative">
                                    <Input
                                        type="text"
                                        onChange={(e) => handleGeneralDataChange(e?.target?.value, 'expire_in_days')}
                                        value={generalData?.expire_in_days}
                                        placeholder="0"
                                        maxLength={3}
                                        className={`w-[80px] pe-[3rem] h-[36px] ${generalDataError?.expire_in_days?.error ? "border-[#DF1C41]" : ""}`}
                                    />
                                    <span className="absolute text-sm top-[9px] right-3 text-[#525866]">Days</span>
                                </div>
                            }
                        </div>
                        {generalDataError?.expire_in_days.error && <div className="text-[#DF1C41] text-[12px] mt-2">{generalDataError?.expire_in_days?.message}</div>}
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
                            <ClientSearchSelect
                                internalClientOptions={internalClientOptions}
                                xeroClientOptions={xeroClientOptions}
                                hubspotClientOptions={hubspotClientOptions}
                                value={generalData?.client_id}
                                onValueChange={handleClientSelect}
                                onXeroValueChange={onXeroValueChange}
                                onHubspotValueChange={onHubspotValueChange}
                                placeholder="Select Client"
                                selectClassName={`w-full ${generalDataError?.client_id?.error ? "border-[#DF1C41]" : ""}`}
                                showSearch={true}
                                showAsDropdown={true}
                                emptyOptionsMessage="No Clients found."
                                searchPlaceholder="Search client..."
                                showFooter={true}
                                handleAddClientDrawer={handleAddClientDrawer}
                                handlePlatformModal={handlePlatformModal}
                            />
                            {generalDataError?.client_id.error && <div className="text-[#DF1C41] text-[12px] mt-2">{generalDataError?.client_id?.message}</div>}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-4">
                        <div className="flex flex-col">
                            <Label className="text-[14px]">Start date</Label>
                            <span className="text-sm text-[#525866] mb-1">When this contract comes into effect</span>
                        </div>
                        <div className="flex items-center">
                            <div className="flex items-center rounded-[10px] bg-[#F5F5F5] h-[40px] border border-[#E5E5E5] w-fit">
                                <span
                                    className={`text-sm cursor-pointer border px-3 rounded-[10px] h-full flex items-center ${proposalTriggerType === 'ON_ACCEPTANCE' ? 'border-[#4D4DFF] bg-white text-[#4D4DFF]' : 'border-transparent hover:border-[#e4e5e7]'}`}
                                    onClick={() => proposalTrigger('ON_ACCEPTANCE')}
                                >On Acceptance</span>
                                <span
                                    className={`text-sm cursor-pointer border px-3 rounded-[10px] h-full flex items-center ${proposalTriggerType === 'ON_SPECIFIC_DATE' ? 'border-[#4D4DFF] bg-white text-[#4D4DFF]' : 'border-transparent hover:border-[#e4e5e7]'}`}
                                    onClick={() => proposalTrigger('ON_SPECIFIC_DATE')}
                                >On Specific Date</span>

                            </div>
                            {proposalTriggerType === 'ON_SPECIFIC_DATE' && <div className="relative ms-3 z-50">
                                <CustomCalender
                                    shortcuts={shortcuts}
                                    date={proposalStartDate}
                                    handleDateChange={handleStartDateChange}
                                    handleApplySelectedDate={handleApplySelectedDate}
                                    handleCancelSelectedDate={handleCancelSelectedDate}
                                    calendarOpen={calendarOpen}
                                    setCalendarOpen={setCalendarOpen}
                                />
                            </div>}
                        </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-1">
                        <Label className="text-[14px]">Contract length</Label>
                        <span className="text-sm text-[#525866] mb-1">Duration of this contract</span>
                        <SearchableSelect
                            options={contractLengthOptions}
                            value={generalData?.contract_length}
                            onValueChange={(e) => handleGeneralDataChange(e, 'contract_length')}
                            placeholder="Select contact length"
                            selectClassName={`w-full`}
                            showAsDropdown={true}
                        />
                    </div>

                    {generalData?.contract_length === 'custom' && <div className="mt-4 relative w-[30%]">
                        <LabelInput
                            onChange={(e) => handleGeneralDataChange(e.target.value, 'contract_custom_length')}
                            onBlur={(e) => handleCustomLength(e.target.value)}
                            value={generalData?.contract_custom_length}
                            id="contract_custom_length"
                            placeholder="Enter number of month"
                            inputLabel="Minimum number of month"
                            inputClassName="w-full pe-[3rem]"
                            fieldClassName=""
                            labelClassName="text-[14px]"
                        />
                        <span className="absolute top-[2.5rem] right-3 text-sm text-[#525866]">Month</span>
                    </div>}

                    <div className="my-4 flex flex-col">
                        <Label className="text-[14px]">Minimum contract term</Label>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-[#525866] font-[350]">{generalData?.contract_start_date ? format(generalData?.contract_start_date, 'dd MMM yyyy') : ''}</span>
                            -
                            <span className="text-sm text-[#525866] font-[350]">{generalData?.contract_end_date ? format(generalData?.contract_end_date, 'dd MMM yyyy') : ''}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}