import { Button, CustomCalender, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Input, Label, Popover, PopoverContent, PopoverTrigger, SearchableSelect, Switch, Tabs, TabsList, TabsTrigger } from "@spmfrontend/ui-components";
import { ChevronDown, ChevronRight, Dot, EllipsisVertical, Pencil, PencilIcon, PenLine, Plus, Save, Trash2, X } from "lucide-react";
import ProposalServiceTable from "../common/ProposalServiceTable";
import { formatUSD } from "@/lib/utils";

export default function ServicesStep({
    handleServiceModal,
    handlePackageModal,
    handleAddPackage,
    addedPackageList,
    selectedServiceData,
    handleServiceDataChange,
    getBillingModeLabel,
    getPriceTypeLabel,
    getDiscountTypeLabel,
    addNewServiceCard,
    addNewService,
    price_charge_types,
    getPriceChargeTypeLabel,
    handleDuplicateService,
    removeService,
    removeServiceCard,
    packCurrentTab,
    handleSelectPackTab,
    handleEditPackName,
    removePackage,
    handleMoveService,
    reCalculateServiceSubtotal,
    calcIndividualServiceTotal,
    handleDragEnd,
    getServiceBillingLabel,
    handleServiceSetting,
    handleServiceSettingChange,
    serviceSettingData,
    durationTypes,
    shortcuts,
    handleBillingDateChange,
    calendarOpen,
    setCalendarOpen,
    handleSelectBiingDate,
    handleCancelBillingDate,
    serviceBillingDate,
    handleSaveServiceSettings,
    handleToogleTaxRates,
    showAddPackageMenu,
    setShowAddPackageMenu,
    handleDropdownTrigger,
    getRecurrServices,
    getRecurrServicesLabel,
    getRecurrServicesPrice,
    getOneTimeServices,
    getOneTimeServicesLabel,
    getOneTimeServicesPrice,
    getVariableServices,
    getOneOffAcceptanceBills,
    getDepositAcceptanceBills,
    getReccAcceptanceBills,
    summaryExpend,
    handleSummaryToggle
}: {
    handleServiceModal: any;
    handlePackageModal: any;
    handleAddPackage: any;
    addedPackageList: any;
    selectedServiceData: any;
    handleServiceDataChange: any;
    getBillingModeLabel: any;
    getPriceTypeLabel: any;
    getDiscountTypeLabel: any;
    addNewServiceCard: any;
    addNewService: any;
    price_charge_types: any;
    getPriceChargeTypeLabel: any;
    handleDuplicateService: any;
    removeService: any;
    removeServiceCard: any;
    packCurrentTab: any;
    handleSelectPackTab: any;
    handleEditPackName: any;
    removePackage: any;
    handleMoveService: any;
    reCalculateServiceSubtotal: any;
    calcIndividualServiceTotal: any;
    handleDragEnd: any;
    getServiceBillingLabel: any;
    handleServiceSetting: any;
    handleServiceSettingChange: any;
    serviceSettingData: any;
    durationTypes: any;
    shortcuts: any;
    handleBillingDateChange: any;
    calendarOpen: any;
    setCalendarOpen: any;
    handleSelectBiingDate: any;
    handleCancelBillingDate: any;
    serviceBillingDate: any;
    handleSaveServiceSettings: any;
    handleToogleTaxRates: any;
    showAddPackageMenu: any;
    setShowAddPackageMenu: any;
    handleDropdownTrigger: any;
    getRecurrServices: any;
    getRecurrServicesLabel: any;
    getRecurrServicesPrice: any;
    getOneTimeServices: any;
    getOneTimeServicesLabel: any;
    getOneTimeServicesPrice: any;
    getVariableServices: any;
    getOneOffAcceptanceBills: any;
    getDepositAcceptanceBills: any;
    getReccAcceptanceBills: any;
    summaryExpend: any;
    handleSummaryToggle: any;
}) {
    
    const columns = [
        {
            accessorKey: "service_name",
            header: "Service",
            headerClassName: 'w-[200px]',
        },
        {
            accessorKey: "billing_mode",
            header: "Billing Mode",
            cellClassName: 'w-[150px]'
        },
        {
            accessorKey: "price_type",
            header: "Price Type",
            cellClassName: 'w-[150px]'
        },
        {
            accessorKey: "dynamic_column",
            header: "",
            cellClassName: 'w-[250px]'
        },
        {
            accessorKey: "discount",
            header: "Discount",
        },
        {
            accessorKey: "tax",
            header: "Tax",
        },
        {
            accessorKey: "is_optional",
            header: "Optional",
        },
        {
            accessorKey: "deposit_amount",
            header: "Deposit",
        },
        {
            accessorKey: "total",
            header: "Total",
        },
    ];

    return (
        <>
            {(selectedServiceData.length == 0) ?
                <div className="h-[80vh] w-[82vw] bg-white flex items-center justify-center">
                    <div className="flex flex-col items-center justify-center text-center w-[45%] m-auto gap-1">
                        <img
                            src="/assets/components/no-service.svg"
                            alt="Services icon"
                        />
                        <Label className="text-[18px] font-[400]">Add services to build your proposal</Label>
                        <span className="text-[#525866] text-[13px] font-[300]">Search and select services from your Service library. If you don’t see the one you want, you can create a new one.</span>

                        <div className="flex items-center gap-4 mt-8">
                            <DropdownMenu open={showAddPackageMenu} onOpenChange={setShowAddPackageMenu}>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="flex items-center gap-1"
                                        onClick={handleDropdownTrigger}
                                    >
                                        <Plus size={14} />
                                        Add Package
                                        <ChevronDown size={14} />
                                    </Button>

                                </DropdownMenuTrigger>

                                <DropdownMenuContent
                                    align="start"
                                    className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                                >
                                    <DropdownMenuItem
                                        onClick={handlePackageModal}
                                        className="rounded-[8px] py-2 px-3"
                                    >
                                        Select Package
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={handleAddPackage}
                                        className="rounded-[8px] py-2 px-3"
                                    >
                                        Create Package
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button
                                variant="primary"
                                className="flex items-center gap-1"
                                onClick={handleServiceModal}
                            >
                                <Plus size={14} />
                                Add Services
                            </Button>
                        </div>
                    </div>
                </div>
                :
                <div className="bg-[#F2F3F9] mx-6 my-4 h-[78vh] overflow-y-auto rounded-[24px] p-4">
                    <div>
                        {addedPackageList.length < 3 ? 
                        <DropdownMenu open={showAddPackageMenu} onOpenChange={setShowAddPackageMenu}>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="flex items-center gap-1"
                                    size="sm"
                                    onClick={handleDropdownTrigger}
                                >
                                    <Plus size={14} />
                                    Add Package
                                    <ChevronDown size={14} />
                                </Button>

                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="start"
                                className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                            >
                                <DropdownMenuItem
                                    onClick={handlePackageModal}
                                    className="rounded-[8px] py-2 px-3"
                                >
                                    Select Package
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={handleAddPackage}
                                    className="rounded-[8px] py-2 px-3"
                                >
                                    Create Package
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        :
                        <Button
                            variant="outline"
                            className="flex items-center gap-1"
                            size="sm"
                            onClick={handleDropdownTrigger}
                        >
                            <Plus size={14} />
                            Add Package
                            <ChevronDown size={14} />
                        </Button>
                        }
                    </div>
                    {addedPackageList?.length > 0 &&
                        <div className="border-b border-[#E2E4E9] px-4 mt-2 flex items-center gap-4">
                            {addedPackageList?.map((item: any, index: any) => (
                                <div
                                    key={`${index}`}
                                    className={`py-4 flex items-center gap-1 border-b-2 cursor-pointer ${packCurrentTab == item ? 'border-[#375DFB]' : 'border-transparent text-[#525866]'}`}
                                    onClick={() => handleSelectPackTab(item)}
                                >
                                    <span>{item}</span>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <EllipsisVertical className="cursor-pointer" size={16} />
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                                        >
                                            <DropdownMenuItem
                                                onClick={(e) => handleEditPackName(e, item)}
                                                className={`rounded-[8px] py-2 px-3`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Pencil size={16} />
                                                    <span>Edit Name</span>
                                                </div>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => { }}
                                                className={`rounded-[8px] py-2 px-3`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Save size={16} />
                                                    <span>Save As Template</span>
                                                </div>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={(e) => removePackage(e, item)}
                                                className={`rounded-[8px] py-2 px-3`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Trash2 color="#DF1C41" size={16} />
                                                    <span className="text-[#DF1C41]">Remove Package</span>
                                                </div>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            ))}
                        </div>
                    }
                    <div>
                        {selectedServiceData?.length > 0 && selectedServiceData?.map((item: any, index: any) => (
                            packCurrentTab == null ?
                                <div
                                    key={`${index}`}
                                    className="bg-white border border-[#E2E4E9] rounded-[14px] mt-4 py-4 pt-0"
                                >
                                    <div className="py-4 px-10 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg font-semibold min-w-[10.5rem]">
                                                {item?.type?.toLowerCase() === 'recurring' ? 'Recurring' : item?.type?.toLowerCase() === 'one_off' ? 'One-off' : 'Deposit'} Services
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <Dot size={18} />
                                                <span className="text-[#525866]">{getServiceBillingLabel(item)}</span>
                                                <span>
                                                    <Popover open={item?.showServiceSetting} onOpenChange={(e) => handleServiceSetting(e, index)}>
                                                        <PopoverTrigger asChild>
                                                            <PenLine size={16} color="#525866" className="cursor-pointer" />
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-[33rem] p-0 border border-[#E2E4E9] rounded-[16px]">
                                                            <div className="">
                                                                <div className="flex items-center justify-between border-b border-[#E2E4E9] p-4">
                                                                    <span>Edit</span>
                                                                    <X size={16} color="#525866" className="cursor-pointer" onClick={() => handleServiceSetting(false, index)} />
                                                                </div>
                                                                <div className="p-4">
                                                                    <div>
                                                                        <Label className="text-[13px] font-[350]">How often do you want to bill?</Label>
                                                                        <Tabs defaultValue={serviceSettingData?.type} className="w-[400px] mt-1">
                                                                            <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('RECURRING', 'type')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="RECURRING"
                                                                                >
                                                                                    Recurring
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('ONE_OFF', 'type')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="ONE_OFF"
                                                                                >
                                                                                    One-Off
                                                                                </TabsTrigger>
                                                                                {/* <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('DEPOSIT', 'type')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="DEPOSIT"
                                                                                >
                                                                                    Deposit
                                                                                </TabsTrigger> */}
                                                                            </TabsList>
                                                                        </Tabs>
                                                                    </div>
                                                                    <div className="mt-8 mb-1">
                                                                        <Label className="text-[13px] font-[350]">Start Billing On</Label>
                                                                        <Tabs defaultValue={serviceSettingData?.billing_on} className="w-[400px]">
                                                                            <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('ACCEPTANCE', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="ACCEPTANCE"
                                                                                >
                                                                                    Acceptance
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('PROPOSAL_START', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="PROPOSAL_START"
                                                                                >
                                                                                    Proposal Start
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('PROPOSAL_END', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="PROPOSAL_END"
                                                                                >
                                                                                    Proposal End
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('SPECIFIC_DATE', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="SPECIFIC_DATE"
                                                                                >
                                                                                    Specific Date
                                                                                </TabsTrigger>
                                                                            </TabsList>
                                                                        </Tabs>
                                                                    </div>
                                                                    {serviceSettingData?.billing_on === 'SPECIFIC_DATE' &&
                                                                        <div className="relative ms-3 z-50">
                                                                            <CustomCalender
                                                                                shortcuts={shortcuts}
                                                                                date={serviceBillingDate}
                                                                                handleDateChange={handleBillingDateChange}
                                                                                handleApplySelectedDate={handleSelectBiingDate}
                                                                                handleCancelSelectedDate={handleCancelBillingDate}
                                                                                calendarOpen={calendarOpen}
                                                                                setCalendarOpen={setCalendarOpen}
                                                                            />
                                                                        </div>}
                                                                    {serviceSettingData?.type == 'RECURRING' && 
                                                                        <div className="mt-8 flex items-center gap-2">
                                                                            <Label className="text-[13px] font-[350] w-max text-nowrap">Service duration</Label>
                                                                            <Input
                                                                                type="text"
                                                                                className="w-12"
                                                                                value={serviceSettingData?.duration}
                                                                                onChange={(e) => handleServiceSettingChange(e.target.value, 'duration')}
                                                                            />
                                                                            <SearchableSelect
                                                                                options={durationTypes}
                                                                                value={serviceSettingData?.duration_type}
                                                                                onValueChange={(e) => handleServiceSettingChange(e, 'duration_type')}
                                                                                placeholder="Select duration type"
                                                                                selectClassName={`w-full`}
                                                                                showAsDropdown={true}
                                                                            />
                                                                        </div>
                                                                    }
                                                                </div>
                                                                <div className="p-4 flex items-center gap-2 justify-end border-t border-[#E2E4E9]">
                                                                    <Button
                                                                        variant="secondaryoutline"
                                                                        size="sm"
                                                                        onClick={() => handleServiceSetting(false, index)}
                                                                    >
                                                                        Cancel
                                                                    </Button>
                                                                    <Button
                                                                        variant="primary"
                                                                        size="sm"
                                                                        onClick={() => handleSaveServiceSettings(index)}
                                                                    >
                                                                        Save
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </PopoverContent>
                                                    </Popover>
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                             <span className="capitalize border border-[#C2D6FF] bg-[#EBF1FF] text-[#375DFB] p-2 text-[12px] rounded-[6px]">
                                                {item?.type?.toLowerCase() === 'recurring' ? 'Recurring' : item?.type?.toLowerCase() === 'one_off' ? 'One-off' : 'Deposit'}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <Switch
                                                    id="tax_rates"
                                                    checked={item?.tax_rate_enabled}
                                                    onCheckedChange={(e) => handleToogleTaxRates(e, index)}
                                                />
                                                <Label htmlFor="tax_rates" className="text-[12px]">Tax rates</Label>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <EllipsisVertical className="cursor-pointer" size={16} />
                                                </DropdownMenuTrigger>

                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                                                >
                                                    <DropdownMenuItem
                                                        onClick={() => handleServiceSetting(true, index)}
                                                        className={`rounded-[8px] py-2 px-3`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <PencilIcon size={16} />
                                                            <span>Edit</span>
                                                        </div>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => removeServiceCard(index)}
                                                        className={`rounded-[8px] py-2 px-3`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Trash2 color="#DF1C41" size={16} />
                                                            <span className="text-[#DF1C41]">Remove</span>
                                                        </div>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    <ProposalServiceTable
                                        columns={columns}
                                        serviceData={item}
                                        data={item?.services}
                                        showTaxRates={item?.tax_rate_enabled}
                                        headerRowClassName="bg-[#FAFAFA] text-[#737373] text-[12px]"
                                        headerCellClassName="text-[#737373] text-[12px]"
                                        handleServiceDataChange={handleServiceDataChange}
                                        getBillingModeLabel={getBillingModeLabel}
                                        getPriceTypeLabel={getPriceTypeLabel}
                                        getDiscountTypeLabel={getDiscountTypeLabel}
                                        serviceListIndex={index}
                                        price_charge_types={price_charge_types}
                                        getPriceChargeTypeLabel={getPriceChargeTypeLabel}
                                        handleDuplicateService={handleDuplicateService}
                                        removeService={removeService}
                                        addedPackageList={addedPackageList}
                                        handleMoveService={handleMoveService}
                                        reCalculateServiceSubtotal={reCalculateServiceSubtotal}
                                        handleDragEnd={handleDragEnd}
                                        calcIndividualServiceTotal={calcIndividualServiceTotal}
                                    />

                                    <div className="pt-4 px-8">
                                        <Button
                                            variant="secondaryoutline"
                                            size="sm"
                                            className="flex items-center gap-1"
                                            onClick={() => addNewService(index)}
                                        >
                                            <Plus size={14} />
                                            {item?.services?.length > 0 ? 'Add Another Service' : 'Add Service'}
                                        </Button>
                                    </div>
                                </div>
                                :
                                packCurrentTab == item?.package &&
                                <div
                                    key={`${index}`}
                                    className="bg-white border border-[#E2E4E9] rounded-[14px] mt-4 py-4 pt-0"
                                >

                                    <div className="py-4 px-10 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg font-semibold min-w-[10.5rem]">
                                                {item?.type?.toLowerCase() === 'recurring' ? 'Recurring' : item?.type?.toLowerCase() === 'one_off' ? 'One-off' : 'Deposit'} Services
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <Dot size={18} />
                                                <span className="text-[#525866]">{getServiceBillingLabel(item)}</span>
                                                <span>
                                                    <Popover open={item?.showServiceSetting} onOpenChange={(e) => handleServiceSetting(e, index)}>
                                                        <PopoverTrigger asChild>
                                                            <PenLine size={16} color="#525866" className="cursor-pointer" />
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-[33rem] p-0 border border-[#E2E4E9] rounded-[16px]">
                                                            <div className="">
                                                                <div className="flex items-center justify-between border-b border-[#E2E4E9] p-4">
                                                                    <span>Edit</span>
                                                                    <X size={16} color="#525866" className="cursor-pointer" onClick={() => handleServiceSetting(false, index)} />
                                                                </div>
                                                                <div className="p-4">
                                                                    <div>
                                                                        <Label className="text-[13px] font-[350]">How often do you want to bill?</Label>
                                                                        <Tabs defaultValue={serviceSettingData?.type} className="w-[400px] mt-1">
                                                                            <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('RECURRING', 'type')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="RECURRING"
                                                                                >
                                                                                    Recurring
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('ONE_OFF', 'type')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="ONE_OFF"
                                                                                >
                                                                                    One-Off
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('DEPOSIT', 'type')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="DEPOSIT"
                                                                                >
                                                                                    Deposit
                                                                                </TabsTrigger>
                                                                            </TabsList>
                                                                        </Tabs>
                                                                    </div>
                                                                    <div className="mt-8 mb-1">
                                                                        <Label className="text-[13px] font-[350]">Start Billing On</Label>
                                                                        <Tabs defaultValue={serviceSettingData?.billing_on} className="w-[400px]">
                                                                            <TabsList className="border border-[#E5E5E5] bg-[#F5F5F5] rounded-[10px] p-0 h-11">
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('ACCEPTANCE', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="ACCEPTANCE"
                                                                                >
                                                                                    Acceptance
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('PROPOSAL_START', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="PROPOSAL_START"
                                                                                >
                                                                                    Proposal Start
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('PROPOSAL_END', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="PROPOSAL_END"
                                                                                >
                                                                                    Proposal End
                                                                                </TabsTrigger>
                                                                                <TabsTrigger
                                                                                    onClick={() => handleServiceSettingChange('SPECIFIC_DATE', 'billing_on')}
                                                                                    className="px-4 py-3 h-11 data-[state=active]:border rounded-[10px] data-[state=active]:border-[#4D4DFF] data-[state=active]:text-[#4D4DFF]"
                                                                                    value="SPECIFIC_DATE"
                                                                                >
                                                                                    Specific Date
                                                                                </TabsTrigger>
                                                                            </TabsList>
                                                                        </Tabs>
                                                                    </div>
                                                                    {serviceSettingData?.billing_on === 'SPECIFIC_DATE' &&
                                                                        <div className="relative ms-3 z-50">
                                                                            <CustomCalender
                                                                                shortcuts={shortcuts}
                                                                                date={serviceBillingDate}
                                                                                handleDateChange={handleBillingDateChange}
                                                                                handleApplySelectedDate={handleSelectBiingDate}
                                                                                handleCancelSelectedDate={handleCancelBillingDate}
                                                                                calendarOpen={calendarOpen}
                                                                                setCalendarOpen={setCalendarOpen}
                                                                            />
                                                                        </div>}
                                                                    {serviceSettingData?.type == 'RECURRING' &&
                                                                        <div className="mt-8 flex items-center gap-2">
                                                                        <Label className="text-[13px] font-[350] w-max text-nowrap">Service duration</Label>
                                                                        <Input
                                                                            type="text"
                                                                            className="w-12"
                                                                            value={serviceSettingData?.duration}
                                                                            onChange={(e) => handleServiceSettingChange(e.target.value, 'duration')}
                                                                        />
                                                                        <SearchableSelect
                                                                            options={durationTypes}
                                                                            value={serviceSettingData?.duration_type}
                                                                            onValueChange={(e) => handleServiceSettingChange(e, 'duration_type')}
                                                                            placeholder="Select duration type"
                                                                            selectClassName={`w-full`}
                                                                            showAsDropdown={true}
                                                                        />
                                                                        </div>
                                                                        }
                                                                </div>
                                                                <div className="p-4 flex items-center gap-2 justify-end border-t border-[#E2E4E9]">
                                                                    <Button
                                                                        variant="secondaryoutline"
                                                                        size="sm"
                                                                        onClick={() => handleServiceSetting(false, index)}
                                                                    >
                                                                        Cancel
                                                                    </Button>
                                                                    <Button
                                                                        variant="primary"
                                                                        size="sm"
                                                                        onClick={() => handleSaveServiceSettings(index)}
                                                                    >
                                                                        Save
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </PopoverContent>
                                                    </Popover>
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="capitalize border border-[#C2D6FF] bg-[#EBF1FF] text-[#375DFB] p-2 text-[12px] rounded-[6px]">
                                                {item?.type?.toLowerCase() === 'recurring' ? 'Recurring' : item?.type?.toLowerCase() === 'one_off' ? 'One-off' : 'Deposit'}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <Switch
                                                    id="tax_rates"
                                                    checked={item?.tax_rate_enabled}
                                                    onCheckedChange={(e) => handleToogleTaxRates(e, index)}
                                                />
                                                <Label htmlFor="tax_rates" className="text-[12px]">Tax rates</Label>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <EllipsisVertical className="cursor-pointer" size={16} />
                                                </DropdownMenuTrigger>

                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-[13rem] border-[#E2E4E9] shadow-[0px_16px_40px_-8px_#585C5F29] rounded-[12px] flex flex-col gap-1"
                                                >
                                                    <DropdownMenuItem
                                                        onClick={() => handleServiceSetting(true, index)}
                                                        className={`rounded-[8px] py-2 px-3`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <PencilIcon size={16} />
                                                            <span>Edit</span>
                                                        </div>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => removeServiceCard(index)}
                                                        className={`rounded-[8px] py-2 px-3`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Trash2 color="#DF1C41" size={16} />
                                                            <span className="text-[#DF1C41]">Remove</span>
                                                        </div>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>

                                    <ProposalServiceTable
                                        columns={columns}
                                        serviceData={item}
                                        data={item?.services}
                                        showTaxRates={item?.tax_rate_enabled}
                                        headerRowClassName="bg-[#FAFAFA] text-[#737373] text-[12px]"
                                        headerCellClassName="text-[#737373] text-[12px]"
                                        handleServiceDataChange={handleServiceDataChange}
                                        getBillingModeLabel={getBillingModeLabel}
                                        getPriceTypeLabel={getPriceTypeLabel}
                                        getDiscountTypeLabel={getDiscountTypeLabel}
                                        serviceListIndex={index}
                                        price_charge_types={price_charge_types}
                                        getPriceChargeTypeLabel={getPriceChargeTypeLabel}
                                        handleDuplicateService={handleDuplicateService}
                                        removeService={removeService}
                                        addedPackageList={addedPackageList}
                                        handleMoveService={handleMoveService}
                                        reCalculateServiceSubtotal={reCalculateServiceSubtotal}
                                        handleDragEnd={handleDragEnd}
                                        calcIndividualServiceTotal={calcIndividualServiceTotal}
                                    />

                                    <div className="pt-4 px-8">
                                        <Button
                                            variant="secondaryoutline"
                                            size="sm"
                                            className="flex items-center gap-1"
                                            onClick={() => addNewService(index)}
                                        >
                                            <Plus size={14} />
                                            {item?.services?.length > 0 ? 'Add Another Service' : 'Add Service'}
                                        </Button>
                                    </div>
                                </div>
                        ))}
                        <div className="pt-4">
                            <Button
                                variant="secondaryoutline"
                                size="sm"
                                className="flex items-center gap-1 bg-white hover:bg-white"
                                onClick={addNewServiceCard}
                            >
                                <Plus size={14} />
                                Add More Services to be billed in a different cycle
                            </Button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 w-[520px] float-right right-0 sticky bottom-0 p-4 bg-white border border-[#E5E5E5] rounded-[16px]">
                        <span className="text-[17px] font-[450] mb-4">Summary</span>
                        <div>
                            <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('recurring')}>
                                <span className="font-[500]">Recurring</span>
                                <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.recurring ? 'rotate-90' : 'rotate-0'}`} />
                            </div>
                            {summaryExpend?.recurring && <div className="ms-8 mt-2">
                                {getRecurrServices()?.map((item: any, index: number) => (
                                    <ul key={index} className="list-disc">
                                        <li className={`${index > 0 && 'mt-1'}`}>
                                            <div className="flex items-center justify-between">
                                                <div className="text-[13px] text-[#525866]">{getRecurrServicesLabel(item)}</div>
                                                <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{formatUSD(getRecurrServicesPrice(item))}</div>
                                            </div>
                                        </li>
                                    </ul>
                                ))}
                            </div>}
                        </div>
                        <div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('upcoming')}>
                                    <span className="font-[500]">Upcoming one-time Payments</span>
                                    <span className="text-[13px] italic text-[#525866]">(Excluding tax)</span>
                                    <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.upcoming ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                                <div className="flex items-center gap-1 cursor-pointer">
                                    <span className="text-[13px] text-[#868C98] font-[600]">(minimum)</span>
                                    <span className="font-[600]">{formatUSD(getOneTimeServices()?.length ? getOneTimeServices()?.map((item: any) => item?.service_subtotal)?.reduce((a: any, b: any) => a + b) : 0)}</span>  
                                </div>
                            </div>
                            {summaryExpend?.upcoming && <div className="ms-8 mt-2">
                                {getOneTimeServices()?.map((item: any, index: number) => (
                                    <ul key={index} className="list-disc">
                                        <li className={`${index > 0 && 'mt-1'}`}>
                                            <div className="flex items-center justify-between">
                                                <div className="text-[13px] text-[#525866]">{getOneTimeServicesLabel(item)}</div>
                                                <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{formatUSD(getOneTimeServicesPrice(item))}</div>
                                            </div>
                                        </li>
                                    </ul>
                                ))}
                            </div>}
                        </div>
                        <div>
                            <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('variable')}>
                                <span className="font-[500]">Variable Charges</span>
                                <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.variable ? 'rotate-90' : 'rotate-0'}`} />
                            </div>
                            {summaryExpend?.variable && <div className="ms-8 mt-2">
                                {getVariableServices()?.map((item: any, index: number) => (
                                    <ul key={index} className="list-disc">
                                        <li className={`${index > 0 && 'mt-1'}`}>
                                            <div className="flex items-center justify-between">
                                                <div className="text-[13px] text-[#525866]">{`Price-range services (${item?.service_billing_type === 'RECURRING' ? 'Recurring' : item?.service_billing_type === 'ONE_OFF' ? 'One-time' : 'Deposit'})`}</div>
                                                <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`${formatUSD(item?.price_range_start || 0)}` + ' - ' + `${formatUSD(item?.price_range_end || 0)}`}</div>
                                            </div>
                                        </li>
                                    </ul>
                                ))}
                            </div>}
                            <div className="mt-2 text-[12px] text-[#868C98] italic">Please note: Final pricing will be confirmed after scope assessment.</div>
                        </div>
                        <hr className="my-3" />
                        <div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleSummaryToggle('payable')}>
                                    <span className="font-[500]">Payable On Acceptance</span>
                                    <span className="text-[13px] italic text-[#525866]">(Excluding tax)</span>
                                    <ChevronRight size={12} className={`mt-1 transform duration-200 ${summaryExpend?.payable ? 'rotate-90' : 'rotate-0'}`} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[13px] text-[#868C98] font-[600]">(minimum)</span>
                                    <span className="font-[600]">{formatUSD(getOneOffAcceptanceBills() + getDepositAcceptanceBills())}</span>
                                </div>
                            </div>
                            {summaryExpend?.payable && <div className="ms-8 mt-2">
                                <ul className="list-disc">
                                    <li>
                                        <div className="flex items-center justify-between">
                                            <div className="text-[13px] text-[#525866]">One-off services billed on proposal acceptance date</div>
                                            <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{formatUSD(getOneOffAcceptanceBills())}</div>
                                        </div>
                                    </li>
                                    <li className="mt-1">
                                        <div className="flex items-center justify-between">
                                            <div className="text-[13px] text-[#525866]">Deposits billed on proposal acceptance date</div>
                                            <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{formatUSD(getDepositAcceptanceBills())}</div>
                                        </div>
                                    </li>
                                    {/* <li className="mt-1">
                                        <div className="flex items-center justify-between">
                                            <div className="text-[13px] text-[#525866]">First cycle of recurring services starting on proposal acceptance</div>
                                            <div className="flex items-center gap-2"><span className="text-[13px] text-[#868C98]">(minimum)</span>{`$${getReccAcceptanceBills()}`}</div>
                                        </div>
                                    </li> */}
                                </ul>
                            </div>}
                        </div>
                    </div>
                </div>
            }
        </>
    );
}