'use client';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, ExportIcon, Input, Label, SearchableSelect, useToast } from "@spmfrontend/ui-components";
import { Check, ChevronDown, Dot, Grid, ListFilter, Plus, Search, SortAsc, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DealsTable from "./DealsTable";
import { KanbanBoard } from "./kanban/board/KanbanBoard";
import type { Status, Priority, DrawerTab, Option } from "../Types";
import {
    dealsData,
    clientOptions,
    ownerOptions,
    proposalOptions,
    statusOptions,
    priorityOptions,
    attachProposal,
    tabs,
    sortOptions,
    recentActivityOptions,
} from "../MockData";
import { initialDealForm, Deal, type DealForm } from "../Types";
import AddDealDrawer from "../create/AddDealDrawer";
import DealDetailsDrawer from "../details/DealDetailsDrawer";

export default function DealsListPage() {
    const router = useRouter();
    const toast = useToast();
    const [DealsList, setDealsList] = useState<any>({ data: [], loading: false, error: null });
    const [deals, setDeals] = useState<Deal[]>(dealsData);
    const [openDealDrawer, setOpenDealDrawer] = useState(false);
    const [drawerView, setDrawerView] = useState("New_Client");
    const [dealForm, setDealForm] = useState<DealForm>(initialDealForm);
    const [pagination, setPagination] = useState<{ page: number; limit: number, totalPage: number }>({ page: 1, limit: 10, totalPage: 1 });
    const [view, setView] = useState("kanban");
    const [openFilter, setOpenFilter] = useState(false);
    const [selectedSort, setSelectedSort] = useState("TITLE_ASC");
    const [selectedStatuses, setSelectedStatuses] = useState<Status[]>([]);
    const [selectedPriority, setSelectedPriority] = useState<Priority | null>(null);
    const [recentActivity, setRecentActivity] = useState<string>('');
    const [selectedProposal, setSelectedProposal] = useState<string>('');
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success">("idle");
    const [mode, setMode] = useState<"add" | "edit">("add");
    const [activeDrawerTab, setActiveDrawerTab] = useState<DrawerTab>('contact');
    const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [minValue, setMinValue] = useState<number>(100);
    const [maxValue, setMaxValue] = useState<number>(560);
    const MIN = 0;
    const MAX = 1000;
    const STEP = 10;

    const hasData = Array.isArray(DealsList?.data) && DealsList.data.length > 0;

    useEffect(() => {
        if (openDealDrawer) {
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
        }
    }, [openDealDrawer]);

    const proposalOptionsForMultiSelect: Option<string>[] = attachProposal.map(p => ({
        label: p.name,
        value: String(p.id),
    }));

    const handlePageChange = (data: any) => {
        setPagination({ ...pagination, page: data?.page || 1 });
    }

    const openNewDealDrawer = () => {
        setSelectedDeal(null);
        setDealForm(initialDealForm);
        setOpenDealDrawer(true);
        setDrawerView("New_Client");
        setMode("add");
    };

    const handleAddDealFromColumn = (status: Status) => {
        setDealForm({
            ...initialDealForm,
            status,
        });
        setOpenDealDrawer(true);
    };


    const handleEditDeal = (deal: Deal) => {
        setSelectedDeal(null);
        setDealForm({
            ...initialDealForm,
            ...deal,
        });

        setMode("edit");
        setOpenDealDrawer(true);

    }

    const handleDeleteDeal = () => {
        console.log("Delete Deals");
    }

    const handleSaveDeal = () => {
        console.log("Save Deals");
        setOpenDealDrawer(false);
        { mode === "add" ? toast.push({ message: "Deal has been successfully added.", type: "success" }) : toast.push({ message: "Deal has been successfully updated.", type: "success" }) }
    }

    const handleCancelDeal = () => {
        console.log("Cancel Deals");
        setOpenDealDrawer(false);
    }

    const handleDealClick = (deal: Deal, tab: DrawerTab = "contact") => {
        setOpenDealDrawer(false);
        setSelectedDeal(deal);
        setActiveDrawerTab(tab);
    };

    const handleDealUpdate = (updatedDeal: Deal) => {
        setDeals(prev =>
            prev.map(d => d.id === updatedDeal.id ? updatedDeal : d)
        );
        setSelectedDeal(updatedDeal);
    };

    const handleDealDelete = (dealId: string) => {
        setDeals(prev => prev.filter(d => d.id !== dealId));
        setSelectedDeal(null);
    };


    const resetFilters = () => {
        setSelectedStatuses([]);
        setSelectedPriority(null);
        setRecentActivity('');
        setSelectedProposal('');
        setMinValue(100);
        setMaxValue(560);
    }

    const applyFilters = () => {
        console.log("Apply Filters");
    }

    return (
        <>
            <div className="min-h-screen h-screen flex flex-col overflow-y-auto md:overflow-hidden">
                <div className="py-3 px-6 sm:px-10 flex sm:flex-row flex-col justify-between items-center w-full">
                    <div className="flex flex-col gap-2 sm:auto w-full">
                        <Label className="font-[500] text-lg ">Deals</Label>
                        <span className="text-[#525866] text-[14px]">Track, manage, and convert your proposals into active clients.</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto mt-3 sm:mt-0">
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto justify-center group border-[#E2E4E9] text-[#525866]
                            hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                        >
                            <ExportIcon size={14} className="fill-[#525866] group-hover:fill-[#375DFB]" />
                            Export
                        </Button>

                        <Button
                            onClick={() => openNewDealDrawer()}
                            variant="primary"
                            className="w-full sm:w-auto justify-center flex gap-2 items-center bg-[#375DFB]
                            hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
                        >
                            <Plus size={14} />
                            New Deals
                        </Button>
                    </div>
                </div>
                <div className="py-3 px-6 sm:px-10 flex sm:flex-row flex-col gap-4 justify-between items-center w-full">
                    {tabs.map((tab) => (
                        <div key={tab.id} className="flex sm:flex-col justify-between gap-1 border border-[#E5E5E5] p-4 w-full rounded-2xl">
                            <Label className="font-[500] text-[14px] ">{tab.label}</Label>
                            <span className="font-[600] sm:text-[26px] text-[16px]">${tab.value}</span>
                        </div>
                    ))}
                </div>
                <div className="py-3 px-6 sm:px-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full">
                    <div className="relative w-full sm:max-w-96">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                        />
                        <Input
                            placeholder="Search Deals"
                            className="w-full pl-10 bg-white"
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-2 w-full sm:w-auto">
                        <div className="flex w-full sm:w-auto">
                            <Button
                                onClick={() => setView("kanban")}
                                variant="outline"
                                className={`w-1/2 sm:w-auto rounded-l-xl rounded-r-none justify-center border-[#E2E4E9]
                                     ${view === "kanban"
                                        ? "bg-white text-[#0A0A0A] border-[#E5E5E5] shadow-[0px_1px_2px_0px_#5258660F]"
                                        : "bg-[#F2F3F9] text-[#525866] hover:bg-white hover:border-[#375DFB] hover:text-[#375DFB]"
                                    }`}
                            >
                                <span className="truncate">Kanban Board</span>
                            </Button>

                            <Button
                                onClick={() => setView("table")}
                                variant="outline"
                                className={`w-1/2 sm:w-auto rounded-r-xl rounded-l-none justify-center border-[#E2E4E9]
                                    ${view === "table"
                                        ? "bg-white text-[#0A0A0A] border-[#E5E5E5] shadow-[0px_1px_2px_0px_#5258660F]"
                                        : "bg-[#F5F5F5] text-[#525866] hover:bg-white hover:border-[#375DFB] hover:text-[#375DFB]"
                                    }`}
                            >
                                <span className="truncate">Table List</span>
                            </Button>
                        </div>

                        <div className="flex w-auto gap-2">
                            {view === "table" && (
                                <div className="flex gap-2 w-full">

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="secondary"
                                                className="w-auto xs:w-auto border border-[#E5E5E5] bg-white flex items-center justify-center xs:justify-between gap-2"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <SortAsc size={16} />
                                                    <span className="hidden lg:inline truncate">Sort by</span>
                                                </div>
                                                <ChevronDown size={16} className="hidden xs:block lg:inline " />
                                            </Button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent align="end" className="w-[220px] border-[#E2E4E9] max-w-[calc(100vw-2rem)]">
                                            {sortOptions.map((item) => {
                                                const isActive = selectedSort === item.value;

                                                return (
                                                    <DropdownMenuItem
                                                        key={item.value}
                                                        onClick={() => setSelectedSort(item.value)}
                                                        className={`px-4 py-3 rounded-md cursor-pointer text-[14px]
                                                        ${isActive
                                                                ? "bg-[#EBF1FF]"
                                                                : "text-[#525866] hover:bg-[#EEF2FF] hover:text-[#375DFB]"
                                                            }`}
                                                    >
                                                        {item.label}
                                                    </DropdownMenuItem>
                                                );
                                            })}
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    <Button
                                        variant="secondary"
                                        className="w-full xs:w-auto border border-[#E5E5E5] bg-white flex gap-2 justify-center"
                                    >
                                        <Grid size={16} />
                                        <span className="sm:hidden lg:inline truncate">Custom Column</span>
                                    </Button>
                                </div>
                            )}

                            <DropdownMenu open={openFilter} onOpenChange={setOpenFilter}>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="secondary"
                                        className="w-full xs:w-auto border border-[#E5E5E5] bg-white flex gap-2 justify-center"
                                    >
                                        <ListFilter size={16} />
                                        <span className="inline sm:hidden lg:inline truncate">Filter</span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={8}
                                    collisionPadding={12}
                                    className="flex flex-col max-w-80 md:w-auto rounded-xl border border-[#E2E4E9] overflow-hidden "
                                >
                                    <div className="flex items-center justify-between px-4 py-3">
                                        <Label className="text-[16px] font-medium">Filter</Label>
                                        <button className="p-1 rounded-md hover:bg-gray-100">
                                            <X size={20} className="text-[#525866]" onClick={() => setOpenFilter(false)} />
                                        </button>
                                    </div>

                                    <DropdownMenuSeparator />

                                    <div className="px-4 py-2 space-y-4 max-h-[230px] overflow-y-auto">
                                        <div className="space-y-2">
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium">Status</Label>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white text-sm"
                                                        >
                                                            <span className="truncate text-[#868C98]">
                                                                {selectedStatuses.length > 0
                                                                    ? statusOptions
                                                                        .filter((x) => selectedStatuses.includes(x.value))
                                                                        .map((x) => x.label)
                                                                        .join(", ")
                                                                    : "Select Status"}
                                                            </span>
                                                            <ChevronDown size={16} className="text-[#525866]" />
                                                        </button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent align="center" className="min-w-[250px] sm:w-full border-[#E2E4E9] rounded-2xl">
                                                        {statusOptions.map((item) => {
                                                            const isChecked = selectedStatuses.includes(item.value);

                                                            return (
                                                                <div
                                                                    key={item.value}
                                                                    onClick={() => {
                                                                        setSelectedStatuses((prev) =>
                                                                            prev.includes(item.value)
                                                                                ? prev.filter((v) => v !== item.value)
                                                                                : [...prev, item.value]
                                                                        );
                                                                    }}
                                                                    className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-sm
                                                                    ${isChecked
                                                                            ? "bg-[#EEF2FF] text-[#375DFB]"
                                                                            : "hover:bg-[#F2F3F9] text-[#0A0A0A]"
                                                                        }`}
                                                                >
                                                                    <span>{item.label}</span>

                                                                    <span
                                                                        className={`h-5 w-5 rounded-md border flex items-center justify-center
                                                                        ${isChecked
                                                                                ? "border-[#375DFB] bg-[#375DFB] text-white"
                                                                                : "border-[#D0D5DD] bg-white text-transparent"
                                                                            }`}
                                                                    >
                                                                        <Check size={14} />
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>

                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Priority</Label>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white text-sm">
                                                        <span className="inline-flex items-center gap-2">
                                                            {selectedPriority ? (
                                                                <span
                                                                    className={`flex items-center gap-1 px-2 py-1 rounded-[6px] text-[12px] font-medium
                                                                    ${selectedPriority === "Low"
                                                                            ? "bg-[#C2D6FF] text-[#162664]"
                                                                            : selectedPriority === "Medium"
                                                                                ? "bg-[#FFDAC2] text-[#6E330C]"
                                                                                : "bg-[#F8C9D2] text-[#710E21]"
                                                                        }`}
                                                                >
                                                                    <Dot
                                                                        size={16}
                                                                        className={`w-4 h-4
                                                                        ${selectedPriority === "Low"
                                                                                ? "text-[#162664]"
                                                                                : selectedPriority === "Medium"
                                                                                    ? "text-[#6E330C]"
                                                                                    : "text-[#710E21]"
                                                                            }`}
                                                                    />
                                                                    {priorityOptions.find((p) => p.value === selectedPriority)?.label}
                                                                </span>
                                                            ) : (
                                                                <span className="px-3 py-1 text-[12px] font-medium text-[#868C98]">
                                                                    Choose Priority
                                                                </span>
                                                            )}
                                                        </span>
                                                        <ChevronDown size={16} className="text-[#525866]" />
                                                    </button>
                                                </DropdownMenuTrigger>

                                                <DropdownMenuContent align="center" className="min-w-[250px] sm:w-full border-[#E2E4E9] rounded-2xl">
                                                    {priorityOptions.map((item) => {
                                                        const isChecked = selectedPriority === item.value;
                                                        return (
                                                            <div
                                                                key={item.value}
                                                                onClick={() => setSelectedPriority(item.value)}
                                                                className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer`}
                                                            >
                                                                <div className={`flex items-center justify-center ${item.value === 'Low' ? 'bg-[#C2D6FF] text-[#162664]' : item.value === 'Medium' ? 'bg-[#FFDAC2] text-[#6E330C]' : 'bg-[#F8C9D2] text-[#710E21]'} px-2 py-1 rounded-[6px]`}>
                                                                    <Dot size={16} className={`${item.value === 'Low' ? 'text-[#162664]' : item.value === 'Medium' ? 'text-[#6E330C]' : 'text-[#710E21]'} w-4 h-4`} />
                                                                    <span className="text-[12px]">{item.label}</span>

                                                                </div>
                                                                <span
                                                                    className={`h-5 w-5 rounded-md border flex items-center justify-center
                                                                    ${isChecked
                                                                            ? "border-[#375DFB] bg-[#375DFB] text-white"
                                                                            : "border-[#D0D5DD] bg-white text-transparent"
                                                                        }`}
                                                                >
                                                                    <Check size={14} />
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Value Range</Label>

                                            <div className="flex items-center">
                                                <div className="flex flex-1 min-w-0 items-center gap-2 px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white">
                                                    <span className="text-[#525866] text-sm">$</span>
                                                    <Input
                                                        type="number"
                                                        readOnly
                                                        value={minValue}
                                                        onChange={(e) => setMinValue(Number(e.target.value))}
                                                        className="pointer-events-none border-0 p-0 h-auto w-full bg-transparent outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 shadow-none"

                                                    />
                                                </div>

                                                <span className="text-[#525866]">—</span>

                                                <div className="flex flex-1 min-w-0 items-center gap-2 px-3 py-2 rounded-lg border border-[#E2E4E9] bg-white">
                                                    <span className="text-[#525866] text-sm">$</span>
                                                    <Input
                                                        type="number"
                                                        readOnly
                                                        value={maxValue}
                                                        onChange={(e) => setMaxValue(Number(e.target.value))}
                                                        className="pointer-events-none border-0 p-0 h-auto w-full bg-transparent outline-none focus:outline-none focus:ring-0 focus-visible:ring-0 shadow-none"
                                                    />
                                                </div>
                                            </div>

                                            <div className="pt-3">
                                                <div className="relative w-full h-6">
                                                    <div className="absolute top-1/2 -translate-y-1/2 w-full h-[6px] rounded-full bg-[#E6E8F0]" />

                                                    <div
                                                        className="absolute top-1/2 -translate-y-1/2 h-[6px] rounded-full bg-[#375DFB]"
                                                        style={{
                                                            left: `${(minValue / MAX) * 100}%`,
                                                            width: `${((maxValue - minValue) / MAX) * 100}%`,
                                                        }}
                                                    />

                                                    <input
                                                        type="range"
                                                        min={MIN}
                                                        max={MAX}
                                                        step={STEP}
                                                        value={minValue}
                                                        onChange={(e) => {
                                                            const value = Number(e.target.value);
                                                            setMinValue(value > maxValue ? maxValue : value);
                                                        }}
                                                        className="absolute w-full h-6 appearance-none bg-transparent pointer-events-auto"
                                                    />

                                                    <input
                                                        type="range"
                                                        min={MIN}
                                                        max={MAX}
                                                        step={STEP}
                                                        value={maxValue}
                                                        onChange={(e) => {
                                                            const value = Number(e.target.value);
                                                            setMaxValue(value < minValue ? minValue : value);
                                                        }}
                                                        className="absolute w-full h-6 appearance-none bg-transparent pointer-events-auto"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Recent Activity</Label>
                                            <SearchableSelect
                                                options={recentActivityOptions}
                                                value={recentActivity}
                                                onValueChange={setRecentActivity}
                                                placeholder="Choose Time"
                                                selectClassName="w-full"
                                                showAsDropdown={true}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Proposal</Label>
                                            <SearchableSelect
                                                options={proposalOptions}
                                                value={selectedProposal}
                                                onValueChange={setSelectedProposal}
                                                placeholder="Select Amount"
                                                selectClassName="w-full"
                                                showAsDropdown={true}
                                            />
                                        </div>
                                    </div>

                                    <DropdownMenuSeparator />

                                    <div className="p-4 flex gap-3">
                                        <Button
                                            variant="outline"
                                            className="w-1/2 border-[#E2E4E9] bg-white"
                                            onClick={resetFilters}
                                        >
                                            Reset Filter
                                        </Button>

                                        <Button
                                            variant="primary"
                                            className="w-1/2 bg-[#375DFB] hover:bg-[#2d4ed7]"
                                            onClick={applyFilters}
                                        >
                                            Apply Filter
                                        </Button>
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
                <div className="flex-1 px-6 sm:px-8 py-3 flex flex-col sm:min-h-0">
                    {!hasData ? (
                        view === 'table' ? (
                            <div className="bg-[#F2F3F9] rounded-[22px] p-4 flex flex-col overflow-y-auto ">
                                <div className="w-full sm:flex-1 sm:min-h-0 sm:overflow-y-auto ">
                                    <DealsTable
                                        data={dealsData}
                                        loading={DealsList?.loading}
                                        pagination={pagination}
                                        handlePageChange={handlePageChange}
                                        onEditDeal={handleEditDeal}
                                        onDeleteDeal={handleDeleteDeal}
                                        onDealClick={handleDealClick}
                                    />
                                </div>
                            </div>
                        ) :
                            (
                                <div className="">
                                    <div className="max-w-full">
                                        <KanbanBoard
                                            deals={deals}
                                            onDealMove={(id, newStatus, oldStatus) => {
                                                setDeals(deals.map(t =>
                                                    t.id === id ? { ...t, status: newStatus, updatedAt: new Date() } : t
                                                ));
                                            }}
                                            onAddDeal={handleAddDealFromColumn}
                                            onDealClick={handleDealClick}
                                            enableSearch={false}
                                            enableFilters={false}
                                            enableViewToggle={false}
                                            enableCreateTask={false}
                                            style={{
                                                showHeader: false,
                                                showStats: false,
                                            }}
                                        />
                                    </div>
                                </div>
                            )
                    ) :
                        (
                            <div className="bg-[#F2F3F9] rounded-[22px] p-4 flex-1 flex justify-center items-center">
                                <div className="flex flex-col justify-center items-center text-center max-w-full lg:max-w-lg 2xl:max-w-2xl px-6 ">
                                    <div>
                                        <img src="/assets/components/empty_deal.svg" alt="No Deals" className="mx-auto mb-4" />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <Label className="font-medium text-[18px] mb-2">No Deals Yet</Label>
                                        <span className="text-[#525866] text-[14px]">Create, send, and track client deals all in one place. Start by adding your first deal to streamline your engagement process.</span>
                                    </div>
                                    <Button
                                        onClick={() => openNewDealDrawer()}
                                        variant="primary" className="mt-6 text-[14px] bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                                        <Plus size={16} color="white" />
                                        Add Deals
                                    </Button>
                                </div>
                            </div>
                        )}
                </div>
            </div>
            <AddDealDrawer
                open={openDealDrawer}
                setOpen={setOpenDealDrawer}
                onCancel={handleCancelDeal}
                onSave={handleSaveDeal}
                mode={mode}
                drawerView={drawerView}
                setDrawerView={setDrawerView}
                dealForm={dealForm}
                setDealForm={setDealForm}
                clientOptions={clientOptions}
                ownerOptions={ownerOptions}
                statusOptions={statusOptions}
                priorityOptions={priorityOptions}
                proposals={proposalOptionsForMultiSelect}
                calendarOpen={calendarOpen}
                setCalendarOpen={setCalendarOpen}
                uploadStatus={uploadStatus}
                setUploadStatus={setUploadStatus}
                uploadProgress={uploadProgress}
                setUploadProgress={setUploadProgress}
            />
            {selectedDeal && (
                <DealDetailsDrawer
                    deal={selectedDeal}
                    open={!!selectedDeal}
                    setOpen={() => setSelectedDeal(null)}
                    onUpdate={handleDealUpdate}
                    onDelete={handleDealDelete}
                    onEdit={(deal: Deal) => {
                        handleEditDeal(deal);
                        setSelectedDeal(null);
                    }}
                    activeTab={activeDrawerTab}
                    proposals={proposalOptionsForMultiSelect}
                />
            )}
        </>
    )
}