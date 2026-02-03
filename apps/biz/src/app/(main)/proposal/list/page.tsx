"use client";

import { Badge, Button, Dialog, DialogContent, DialogFooter, DialogTitle, DialogTrigger, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, ExportIcon, Input, Label, MultiSelect, RangeCalender, SearchableSelect, useToast } from "@spmfrontend/ui-components";
import { ChevronDown, FunnelX, ListFilter, Loader2, Plus, Repeat, Search, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import ProposalTabs from "./ProposalTabs";
import ProposalTable from "./ProposalTable";
import { apiDelete, apiGet, apiPost } from "@/app/helper/api";
import Cookies from 'js-cookie';
import { useDataStore } from "@/app/store/data.store";
import { faker } from "@faker-js/faker";
import { format } from "date-fns";
import { capitalizeFirstLetter, formatUSD } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { ProposalDetailsDrawer } from "../details/page";

export type proposalStatuses = "All" | "DRAFT" | "AWAITING_ACCEPTANCE" | "ACCEPTED" | "LOST" | "WON" | "WORK_STARTED" | "ENDING_SOON" | "EXPIRED";
export type Step = "Details" | "Introduction" | "Brochure" | "Services" | "Pricing" | "Add. Docs." | "Terms" | "Next Step";

const defaultStatusCounts = {
    All: 0,
    DRAFT: 0,
    AWAITING_ACCEPTANCE: 0,
    ACCEPTED: 0,
    LOST: 0,
    WON: 0,
    WORK_STARTED: 0,
    ENDING_SOON: 0,
    EXPIRED: 0
};

const amountRangeOptions = [
    { label: '$0-$500', value: '0-500' },
    { label: '$500-$1000', value: '500-1000' },
    { label: '$1000-$2000', value: '1000-2000' },
    { label: '$2000-$5000', value: '2000-5000' },
    { label: '$5000-$10000', value: '5000-10000' },
    { label: '>$10000', value: '>10000' }
]

const PROPOSAL_EXPORT_HEADERS = [
    { label: "Client", key: "client_id" },
    { label: "Proposal Name", key: "proposal_name" },
    { label: "Status", key: "status" },
    { label: "Date Created", key: "created_at" },
    { label: "Contract Start", key: "contract_start_date" },
    { label: "Amount", key: "amount" },
];

const defaultStepsOrder = [
    'Details',
    'Introduction',
    "Services",
    "Pricing",
    "Terms",
    "Next Step",
]

const durationTypes = [
    { label: 'Days', value: 'DAYS' },
    { label: 'Weeks', value: 'WEEKS' },
    { label: 'Months', value: 'MONTHS' },
    { label: 'Years', value: 'YEARS' }
];

const price_charge_types = [
    { value: 'PER_DAY', label: 'Per Day' },
    { value: 'PER_WEEK', label: 'Per Week' },
    { value: 'PER_MONTH', label: 'Per Month' },
    { value: 'PER_YEAR', label: 'Per Year' }
];

export default function ProposalListPage() {
    const router = useRouter();
    const toast = useToast();
    const customfetch = useDataStore((s: any) => s.fetch);
    const cache = useDataStore((s: any) => s.cache);
    const orgClientList = cache["clientList"];
    const [status, setStatus] = useState<proposalStatuses>("All");
    const [proposalList, setProposalList] = useState<any>({ data: null, loading: false, error: null });
    const [statusCounts, setStatusCounts] = useState<any>(defaultStatusCounts);
    const [pagination, setPagination] = useState<{ page: number; limit: number, totalPage: number }>({ page: 1, limit: 10, totalPage: 1 });
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [currentProposal, setCurrentProposal] = useState<any>(null);
    const [showFilters, setShowFilters] = useState<boolean>(false);
    const [filterApplied, setFilterApplied] = useState<boolean>(false);
    const [filterData, setFilterData] = useState<any>({
        client_id: [],
        created_from: "",
        created_to: "",
        contract_start_from: "",
        contract_start_to: "",
        amount: "",
    })
    const [calendarOpen, setCalendarOpen] = useState<any>({
        created: false,
        contract: false
    });
    const [createdRange, setCreatedRange] = useState<any>({
        from: '',
        to: '',
        month: '',
    });
    const [contStartRange, setContStartRange] = useState<any>({
        from: '',
        to: '',
        month: '',
    })
    const [clientListOptions, setClientListOptions] = useState<any>([]);
    const [allRowSelected, setAllRowSelected] = useState(false);
    const [selectedProposals, setSelectedProposals] = useState<any>([]);
    const [showRenewModal, setShowRenewModal] = useState(false);
    const [renewLoading, setRenewLoading] = useState(false);
    const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);
    const [currentStep, setCurrentStep] = useState<Step>("Details");
    const [openProposalDrawer, setOpenProposalDrawer] = useState(false);
    const [activeProposalId, setActiveProposalId] = useState<string | null>(null);
    const [proposalDetails, setProposalDetails] = useState<any>(null);
    const [proposalDetailsLoading, setProposalDetailsLoading] = useState(false);
    const [thumbnailType, setThumbnailType] = useState('image');

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const from = faker.date.between({
        from: startOfMonth,
        to: new Date(now.getFullYear(), now.getMonth(), 15),
    });
    const to = faker.date.between({
        from: new Date(now.getFullYear(), now.getMonth(), 16),
        to: endOfMonth,
    });

    const drawerStepOrder: Step[] = React.useMemo(() => {
        if (!proposalDetails) return defaultStepsOrder as Step[];

        const steps: Step[] = [
            "Details",
            "Introduction",
        ];

        if (proposalDetails?.content_pdf_data?.url) {
            steps.push("Brochure");
        }
        if (proposalDetails?.addition_doc_urls?.length > 0) {
            steps.push("Add. Docs.");
        }

        steps.push(
            "Services",
            "Pricing",
            "Terms",
            "Next Step"
        );

        return steps;

    }, [proposalDetails]);


    useEffect(() => {
        if (proposalDetails) {
            setCurrentStep("Details");
        }
    }, [proposalDetails]);

    const addNewProposal = () => {
        router.push("/proposal/create");
    }

    const convertToCSV = (data: any[]) => {
        if (!data.length) return "";

        const headerRow = PROPOSAL_EXPORT_HEADERS
            .map(h => `"${h.label}"`)
            .join(",");
        const rows = data.map(item =>
            PROPOSAL_EXPORT_HEADERS.map(h => {
                let value = item[h.key];

                if (h.key === "client_id") {
                    value = item?.client?.client_name || "";
                }

                if (h.key === 'status') {
                    value = capitalizeFirstLetter(item[h.key]?.toLowerCase());
                }

                if (h.key === 'created_at' || h.key === 'contract_start_date') {
                    value = item[h.key] ? format(new Date(item[h.key]), "dd MMM yyyy") : "";
                }

                if (h.key === 'amount') {
                    value = item?.service_total_amount ? formatUSD(item?.service_total_amount) : "";
                }

                if (typeof value === "boolean") {
                    value = value ? "Yes" : "No";
                }

                if (value === null || value === undefined) {
                    value = "";
                }

                return `"${String(value).replace(/"/g, '""')}"`;
            }).join(",")
        );
        return [headerRow, ...rows].join("\n");
    };

    const downloadCSV = (csv: string, fileName: string) => {
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const exportProposals = async () => {
        setExportLoading(true);
        await apiGet<any>(`/proposal/list?is_export=${true}&status=${status}`)
            .then(res => {
                const data = res?.data?.data || res?.data || [];
                if (!data.length) {
                    toast.push({ message: "No data to export", type: "error" });
                    return;
                }
                const csv = convertToCSV(data);
                downloadCSV(csv, `${status}_proposal_list_${format(new Date(), "yyyy-MM-dd_HH-mm")}.csv`);
                setExportLoading(false);
            }).catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: err?.message?.[0] || "Failed to export proposals", type: "error" });
                setExportLoading(false);
            });
    }

    const fetchProposals = async (applyFilter: boolean = false, pagination?: any) => {
        setProposalList({ data: null, loading: true , error: null });
        let apiUrl = `/proposal/list?page=${pagination.page}&limit=${pagination.limit}&status=${status}`;
        if (applyFilter) {
            apiUrl = `${apiUrl}&client_id=${filterData?.client_id?.join(',')}&created_from=${filterData.created_from}&created_to=${filterData.created_to}&contract_start_from=${filterData.contract_start_from}&contract_start_to=${filterData.contract_start_to}&amount=${filterData.amount}&search_term=${debouncedSearch}`;
        }
        await apiGet<any>(apiUrl)
            .then(res => {
                if (res?.data?.data && res.data.success) {
                    if (applyFilter) {
                        setFilterApplied(true);
                    }
                    setProposalList({ data: res.data.data, loading: false, error: null });
                    setStatusCounts(res.data.statusCounts);
                    setPagination({ page: res.data.pagination.currentPage || 1, limit: res.data.pagination.limit || 10, totalPage: res.data.pagination.totalPages || 1 });
                } else {
                    setProposalList({ data: [], loading: false, error: null });
                    setStatusCounts(res.data.statusCounts || defaultStatusCounts);
                    setPagination({ page: 1, limit: 10, totalPage: 1 });
                }
            })
            .catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to fetch proposals", type: "error" });
                setProposalList({ data: [], loading: false, error: err });
                setStatusCounts(defaultStatusCounts);
                setPagination({ page: 1, limit: 10, totalPage: 1 });
            });
    }

    useEffect(() => {
        fetchProposals(isFilterApplied(), pagination);
    }, [status]);

    const handlePageChange = (data: any) => {
        setPagination({ ...pagination, page: data?.page || 1 });
        fetchProposals(isFilterApplied(), { ...pagination, page: data?.page || 1 });
    }

    const handleReviewProposal = async (proposalId: string) => {
        setActiveProposalId(proposalId);
        setOpenProposalDrawer(true);

    }

    const getProposalDetails = async (proposalId: string) => {
        if (!proposalId) return;

        setProposalDetailsLoading(true);

        try {
            const res = await apiGet<any>(
                `/proposal/details?proposal_id=${proposalId}`
            );

            if (res?.status === 200 && res?.data?.success) {
                setProposalDetails(res.data.data);
            } else {
                setProposalDetails(null);
            }

        } catch (error) {
            console.error('error in getting proposal details', error);
            setProposalDetails(null);
        } finally {
            setProposalDetailsLoading(false);
        }
    };

    useEffect(() => {
        if (!activeProposalId) return;

        setProposalDetails(null);
        getProposalDetails(activeProposalId);
    }, [activeProposalId]);


    const handleEditProposal = (proposalId: string) => {
        try {
            apiGet<any>(`/proposal?proposal_id=${proposalId}`)
                .then(res => {
                    if (res?.data?.data && res.data.success) {
                        router.push(`/proposal/create?proposalId=${proposalId}&step=${res.data.data.current_step}`);
                    } else {
                        toast.push({ message: "Failed to fetch proposal", type: "error" });
                    }
                })
                .catch(err => {
                    console.log('err in proposal list', err)
                    toast.push({ message: "Failed to fetch proposal", type: "error" });
                });
        } catch (error) {
            toast.push({ message: "Failed to fetch proposal", type: "error" });
        }
    }

    const handleCopyProposal = (proposalId: string) => {
        router.push(`/proposal/create?copy_proposal_id=${proposalId}&create_type=copy`);
    }

    const handleMarkLostProposal = async (proposalId: string) => {
        await apiPost<any>(`/proposal/update/status`, { proposal_ids: [proposalId], status: 'LOST' })
            .then(res => {
                if (res?.data?.success) {
                    toast.push({ message: "Proposal marked as lost successfully", type: "success" });
                    fetchProposals(isFilterApplied(), pagination);
                } else {
                    toast.push({ message: "Failed to mark proposal as lost", type: "error" });
                }
            })
            .catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to mark proposal as lost", type: "error" });
            })
    }

    const handleDeleteModalOpen = (proposalId: string) => {
        const proposal = proposalList.data.find((proposal: any) => proposal.id === proposalId);
        setCurrentProposal(proposal);
        setOpenDeleteDialog(true);
    }

    const handleDeleteProposal = (proposalId: string) => {
        try {
            if (!proposalId) {
                return toast.push({ message: "Proposal Id is required", type: "error" });
            }
            apiDelete<any>(`/proposal?proposal_id=${proposalId}`)
                .then(res => {
                    if (res.data.success) {
                        setOpenDeleteDialog(false);
                        toast.push({ message: "Proposal deleted successfully", type: "success" });
                        fetchProposals(isFilterApplied(), pagination);
                    } else {
                        setOpenDeleteDialog(false);
                        toast.push({ message: "Failed to delete proposal", type: "error" });
                    }
                })
                .catch(err => {
                    setOpenDeleteDialog(false);
                    console.log('err in proposal list', err)
                    toast.push({ message: "Failed to delete proposal", type: "error" });
                });
        } catch (error) {
            setOpenDeleteDialog(false);
            console.log('err in proposal list', error)
            toast.push({ message: "Failed to delete proposal", type: "error" });
        }
    }

    const handleBulkDeleteProposal = async () => {
        await apiPost<any>(`/proposal/bulk/delete`, { proposal_ids: selectedProposals })
            .then(res => {
                if (res?.data?.success) {
                    toast.push({ message: `${selectedProposals.length} proposals have been deleted.`, type: "success" });
                    fetchProposals(isFilterApplied(), pagination);
                    handleClearSelection();
                    setShowBulkDeleteDialog(false);
                } else {
                    toast.push({ message: "Failed to delete proposals", type: "error" });
                }
            })
            .catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to delete proposals", type: "error" });
            })
    }

    const handlePreviewProposal = (proposalData: any) => {
        let token = Cookies.get('__session') || Cookies.get('__org_session') || Cookies.get('clerk_session');
        window.open(`${process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL}/client-portal?client_id=${proposalData?.client?.id}&proposal_id=${proposalData?.id}&token=${token}&is_preview=true`, '_blank');
    }

    const handleSelectAll = (checked: boolean) => {
        setAllRowSelected(checked);
        setSelectedProposals(checked ? proposalList.data.map((proposal: any) => proposal.id) : []);
    }

    const handleSelectRow = (checked: boolean, proposalId: string) => {
        if (checked) {
            setSelectedProposals([...selectedProposals, proposalId]);
        } else {
            setAllRowSelected(false);
            setSelectedProposals(selectedProposals.filter((item: any) => item !== proposalId));
        }
    }

    const getOrgClientList = async () => {
        customfetch("clientList", () => apiGet<any>("/clients/list").then((r) => r.data));
    }

    const updateFilterData = (key: string, value: any) => {
        setFilterData({ ...filterData, [key]: value });
    }

    const handleDateChange = (date: any, key: string, type: string) => {
        if (key == 'month') {
            if (type === 'created') {
                setCreatedRange((prev: any) => ({
                    ...prev,
                    month: date
                }))
            } else if (type === 'contract') {
                setContStartRange((prev: any) => ({
                    ...prev,
                    month: date
                }))
            }
        } else {
            if (type === 'created') {
                setCreatedRange((prev: any) => ({
                    ...prev,
                    from: date?.from,
                    to: date?.to
                }));
            } else if (type === 'contract') {
                setContStartRange((prev: any) => ({
                    ...prev,
                    from: date?.from,
                    to: date?.to
                }));
            }
        }
    }

    const applyDateRange = (key: string) => {
        if (key === 'created') {
            setFilterData((prev: any) => ({
                ...prev,
                created_from: createdRange.from,
                created_to: createdRange.to
            }))
            setCalendarOpen((prev: any) => ({
                ...prev,
                created: false
            }))
        } else if (key === 'contract') {
            setFilterData((prev: any) => ({
                ...prev,
                contract_start_from: contStartRange.from,
                contract_to: contStartRange.to
            }))
            setCalendarOpen((prev: any) => ({
                ...prev,
                contract: false
            }))
        }
    }

    const handleResetFilter = () => {
        setFilterData({
            client_id: [],
            created_from: "",
            created_to: "",
            contract_start_from: "",
            contract_start_to: "",
            amount: "",
        })
        setShowFilters(false);
        fetchProposals(false, pagination);
        setFilterApplied(false);
    }

    const handleApplyFilter = () => {
        fetchProposals(true, pagination);
        setShowFilters(false);
    }

    const handleCalenderOpen = (key: string) => {
        setCalendarOpen((prev: any) => ({
            ...prev,
            [key]: true
        }))
    }

    const cancelDateRange = (key: string) => {
        if (key === 'created') {
            setCreatedRange({ from: from, to: to });
            setCalendarOpen((prev: any) => ({
                ...prev,
                created: false
            }))
        } else if (key === 'contract') {
            setContStartRange({ from: from, to: to });
            setCalendarOpen((prev: any) => ({
                ...prev,
                contract: false
            }))
        }
    }

    const isFilterApplied = () => {
        return filterApplied && (filterData.client_id?.length ||
            filterData?.created_from !== '' ||
            filterData?.created_to !== '' ||
            filterData?.contract_start_from !== '' ||
            filterData?.contract_start_to !== '' ||
            filterData?.amount !== '')
    }

    const getAppliedFilterCount = () => {
        let count = 0;
        if (filterData?.client_id?.length) count++;
        if (filterData?.created_from !== '') count++;
        if (filterData?.contract_start_from !== '') count++;
        if (filterData?.amount !== '') count++;
        return count;
    }

    const closeFilters = () => {
        setShowFilters(false);
        setFilterData({
            client_id: [],
            created_from: "",
            created_to: "",
            contract_start_from: "",
            contract_start_to: "",
            amount: "",
        })
    }

    const handleClearSelection = () => {
        setSelectedProposals([]);
        setAllRowSelected(false);
    }

    const handleRenewModal = () => {
        setShowRenewModal(true);
    }

    const handleRenewProposal = async () => {
        setRenewLoading(true);
        await apiPost<any>(`/proposal/update/status`, { proposal_ids: selectedProposals, status: 'DRAFT' })
            .then(res => {
                if (res?.data?.success) {
                    toast.push({ message: `${selectedProposals.length} proposals have been updated and saved as drafts.`, type: "success" });
                    fetchProposals(isFilterApplied(), pagination);
                    handleClearSelection();
                    setRenewLoading(false);
                    setShowRenewModal(false);
                } else {
                    toast.push({ message: "Failed to renew proposal(s)", type: "error" });
                    setRenewLoading(false);
                }
            })
            .catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to renew proposal(s)", type: "error" });
                setRenewLoading(false);
            })
    }

    const markasExpired = async () => {
        setProposalList({ ...proposalList, loading: true });
        await apiPost<any>(`/proposal/update/status`, { proposal_ids: selectedProposals, status: 'EXPIRED' })
            .then(res => {
                if (res?.data?.success) {
                    toast.push({ message: `${selectedProposals.length} proposals have been marked as expired`, type: "success" });
                    fetchProposals(isFilterApplied(), pagination);
                    handleClearSelection();
                } else {
                    toast.push({ message: "Failed to mark selected proposals as expired", type: "error" });
                }
            })
            .catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to mark selected proposals as expired", type: "error" });
            })
    }

    const movetoDraft = async () => {
        setProposalList({ ...proposalList, loading: true });
        await apiPost<any>(`/proposal/update/status`, { proposal_ids: selectedProposals, status: 'DRAFT' })
            .then(res => {
                if (res?.data?.success) {
                    toast.push({ message: `${selectedProposals.length} proposals have been moved to draft`, type: "success" });
                    fetchProposals(isFilterApplied(), pagination);
                    handleClearSelection();
                } else {
                    toast.push({ message: "Failed to move selected proposals to draft", type: "error" });
                }
            })
            .catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to move selected proposals to draft", type: "error" });
            })
    }

    const bulkDelete = () => {
        setShowBulkDeleteDialog(true);
    }

    useEffect(() => {
        fetchProposals(true, pagination);
    }, [debouncedSearch]);

    useEffect(() => {
        getOrgClientList();
    }, []);

    useEffect(() => {
        if (orgClientList?.data?.data?.length > 0) {
            let clientList: any = [];
            orgClientList?.data?.data?.forEach((client: any) => {
                clientList.push({ label: client.client_name, value: client.id });
            })
            setClientListOptions(clientList);
        }
    }, [orgClientList])

    const getEmbedUrl = (videoUrl: any) => {
        if (!videoUrl) return null;

        // YouTube
        if (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
            let videoId = "";
            if (videoUrl.includes("v=")) {
                videoId = videoUrl.split("v=")[1]?.split("&")[0];
            } else if (videoUrl.includes("youtu.be/")) {
                videoId = videoUrl.split("youtu.be/")[1]?.split("?")[0];
            } else if (videoUrl.includes("/shorts/")) {
                videoId = videoUrl.split("/shorts/")[1]?.split("?")[0];
            }
            return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
        }

        // Vimeo
        if (videoUrl.includes("vimeo.com")) {
            const id = videoUrl.split("vimeo.com/")[1];
            return id ? `https://player.vimeo.com/video/${id}` : null;
        }

        // Loom
        if (videoUrl.includes("loom.com")) {
            const id = videoUrl.split("/share/")[1];
            return id ? `https://www.loom.com/embed/${id}` : null;
        }

        return null;
    };

    const handleThumbnailType = (type: string) => {
        setThumbnailType(type);
    }

    const getDurationTypeLabel = (type: any) => {
        let currentType = durationTypes.find((item: any) => item.value == type);
        return currentType?.label
    }

    const getServicePriceLabel = (service: any) => {
        switch (service?.service_billing_type) {
            case 'RECURRING':
                return `Billed ${`every ${getDurationTypeLabel(service?.service_duration_type)}`}`
            case 'ONE_OFF':
            case 'DEPOSIT':
                return `Billed on ${service?.service_billing_on == 'ACCEPTANCE' ? 'acceptance' : service?.service_billing_on == 'SPECIFIC_DATE' ? (service?.service_billing_start_date ? format(service?.service_billing_start_date, 'dd MMMM yyyy') : '') : 'completion'}`
            default:
                return '';
        }
    }

    const getServicePriceValue = (services: any) => {
        let total = 0;
        if (services?.filter((item: any) => item.price_type != 'INCLUDED')?.every((item: any) => item.price_type == 'FIXED')) {
            services?.map((item: any) => {
                total += item.price * item.quantity;
            })
            return `$${total.toFixed(2)}`;
        } else {
            return 'Prices to be confirmed';
        }
    }

    const getPriceChargeTypeLabel = (type: any) => {
        let currentType = price_charge_types.find((item: any) => item.value == type);
        return currentType?.label
    }

    const getIndivisualServicePriceValue = (service: any) => {
        let total = 0;
        switch (service?.price_type) {
            case 'FIXED':
                total = service.price * service.quantity;
                return `$${total.toFixed(2)}`;
            case 'UNIT_PRICE':
                return `$${service.price} ${getPriceChargeTypeLabel(service?.price_charge_type)}`;
            case 'MINIMUM_PRICE':
                return `From $${service.price}`;
            case 'PRICE_RANGE':
                return `From $${service.price_range_start} to $${service.price_range_end}`;
            case 'INCLUDED':
                return 'Included';
            default:
                return '';
        }
    }

    const getServiceEndDate = (startDate: any, duration: any, type: any) => {
        switch (type) {
            case 'DAYS':
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth(), new Date(startDate).getDate() + duration);
            case 'WEEKS':
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth(), new Date(startDate).getDate() + (duration * 7));
            case 'MONTHS':
                return new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth() + parseFloat(duration || 0), new Date(startDate).getDate());
            case 'YEARS':
                return new Date(new Date(startDate).getFullYear() + duration, new Date(startDate).getMonth(), new Date(startDate).getDate());
            default:
                return '';
        }
    }

     const handleCopyProposalLink = (proposalData: any) => {
        let token = Cookies.get('__session') || Cookies.get('__org_session') || Cookies.get('clerk_session');
        navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL}/client-portal?client_id=${proposalData?.client?.id}&proposal_id=${proposalData?.id}&token=${token}`);
    }

    const proposalLink = (proposalData: any) => {
        let token = Cookies.get('__session') || Cookies.get('__org_session') || Cookies.get('clerk_session');
        return `${process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL}/client-portal?client_id=${proposalData?.client?.id}&proposal_id=${proposalData?.id}&token=${token}`;
    }

    return (
        <>
            <Dialog open={openDeleteDialog}>
                <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
                    <DialogTitle></DialogTitle>
                    <div className="flex flex-col items-center gap-2 px-6 pt-6">
                        <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
                            <Trash2 size={20} className="text-red-600" />
                        </div>
                        <h3 className="text-base font-[600] text-center">Remove Proposal?</h3>
                    </div>
                    <div className="flex flex-col items-center px-6 max-w-[25rem]">
                        <span className="text-[12px] text-[#525866] ">{`Are you sure you want to remove ${currentProposal?.proposal_name ? `"${currentProposal.proposal_name}"` : 'this proposal'}?`}</span>
                    </div>
                    <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
                        <DialogTrigger asChild>
                            <Button variant="secondaryoutline" className="w-full" onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                        </DialogTrigger>
                        <DialogTrigger asChild>
                            <Button variant="danger" className="w-full" onClick={() => handleDeleteProposal(currentProposal?.id)}>Remove</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={showBulkDeleteDialog}>
                <DialogContent isClosable={false} className="p-0 min-w-[25rem]">
                    <DialogTitle></DialogTitle>
                    <div className="flex flex-col items-center gap-2 px-6 pt-6">
                        <div className="flex justify-center items-center w-10 h-10 rounded-lg bg-[#FDEDF0]">
                            <Trash2 size={20} className="text-red-600" />
                        </div>
                        <h3 className="text-base font-[600] text-center">Remove Proposals?</h3>
                    </div>
                    <div className="flex flex-col items-center px-6 max-w-[25rem]">
                        <span className="text-[12px] text-[#525866] ">{`Are you sure you want to remove these ${selectedProposals?.length} proposals?`}</span>
                    </div>
                    <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
                        <DialogTrigger asChild>
                            <Button variant="secondaryoutline" className="w-full" onClick={() => setShowBulkDeleteDialog(false)}>Cancel</Button>
                        </DialogTrigger>
                        <DialogTrigger asChild>
                            <Button variant="danger" className="w-full" onClick={() => handleBulkDeleteProposal()}>Remove</Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={showRenewModal} onOpenChange={setShowRenewModal}>
                <DialogContent className="p-0 min-w-[25rem]">
                    <DialogTitle></DialogTitle>
                    <div className="flex flex-col items-center gap-2 px-6 pt-6">
                        <h3 className="text-base font-[600] text-center">Renew proposals</h3>
                    </div>
                    <div className="flex flex-col gap-4 items-center text-center px-6 max-w-[25rem]">
                        <span className="text-[12px] text-[#525866]">{`${selectedProposals.length} proposals were selected. Only proposals with statuses of `}<span className="font-[550] text-[12px]">Won</span>, <span className="font-[550] text-[12px]">Accepted</span> and <span className="font-[550] text-[12px]">Expired</span> will be extended.</span>
                        <span className="text-[12px] text-[#525866]">Proposals that do not meet the requirements will be automatically skipped.</span>
                    </div>
                    <DialogFooter className="border-t border-t-[#E2E4E9] py-4 px-6 justify-center">
                        <DialogTrigger asChild>
                            <Button disabled={renewLoading} variant="secondaryoutline" className="w-full" onClick={() => setShowRenewModal(false)}>Cancel</Button>
                        </DialogTrigger>
                        <DialogTrigger asChild>
                            <Button disabled={renewLoading} variant='primary' className="w-full" onClick={() => handleRenewProposal()}>
                                {renewLoading && <Loader2 className="mr-1 animate-spin" size="sm" />}
                                Renew proposals
                            </Button>
                        </DialogTrigger>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="px-8 py-6">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="font-[500]">Proposals</h1>
                        <span className="text-[#525866] text-[12px]">Create, send, and track client proposals with ease </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button disabled={exportLoading} onClick={() => exportProposals()} variant="outline" className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]">
                            {exportLoading ? <Loader2 className="mr-1 animate-spin" size="sm" /> : <ExportIcon className="fill-[#525866] group-hover:fill-[#375DFB]" />}
                            Export
                        </Button>
                        <Button disabled={exportLoading} onClick={() => addNewProposal()} variant="primary" className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                            <Plus size={16} strokeWidth={2} color="white" />
                            Add Proposal
                        </Button>
                    </div>
                </div>
                <div className="space-y-4 pt-8">
                    <ProposalTabs status={status} onChange={setStatus} statusCounts={statusCounts} />
                    {/* Search + Filter */}
                    <div className="bg-[#F2F3F9] rounded-[22px] p-4 h-[80vh] overflow-y-auto">
                        <div className="flex gap-3 pb-4 items-center justify-between">
                            <div className="flex gap-3 items-center">
                                <div className="relative w-[320px]">
                                    <Search
                                        size={16}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                                    />
                                    <Input
                                        placeholder="Search proposals"
                                        className="w-full pl-10 bg-white"
                                        onChange={(e) => setSearch(e?.target?.value)}
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    {isFilterApplied() && (
                                        <Button
                                            variant='secondaryoutline'
                                            className="flex items-center gap-2 bg-white relative"
                                            onClick={handleResetFilter}
                                        >
                                            <FunnelX size={16} />
                                            Clear Filter
                                        </Button>
                                    )}
                                    <DropdownMenu open={showFilters} onOpenChange={setShowFilters}>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="secondaryoutline" className="bg-white h-[40px] border border-[#E5E5E5] relative">
                                                <ListFilter size={16} />
                                                Filter
                                                {isFilterApplied() && <Badge className="-top-1 -right-2 absolute z-10 h-5 min-w-5 rounded-full px-1 text-xs">
                                                    {getAppliedFilterCount()}
                                                </Badge>}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-[360px] border rounded-[10px] border-[#E2E4E9] p-0">
                                            <div className="flex items-center justify-between border-b border-[#E2E4E9] p-4">
                                                <span className="text-[13px] font-[450]">Filter</span>
                                                <X onClick={() => closeFilters()} size={16} className="cursor-pointer" />
                                            </div>
                                            <div className="px-4 mt-4">
                                                <Label className="text-[13px]">Client</Label>
                                                <MultiSelect
                                                    selectList={clientListOptions}
                                                    selectedValues={filterData?.client_id ?? []}
                                                    updatedSelectedValues={(value) => updateFilterData('client_id', value)}
                                                    listPlaceholder="Select Client"
                                                    className="mt-1"
                                                    showSearch={false}
                                                />
                                            </div>
                                            <div className="px-4 mt-4">
                                                <Label className="text-[13px]">Created Date</Label>
                                                <RangeCalender
                                                    calendarOpen={calendarOpen?.created}
                                                    handleCalenderOpen={() => handleCalenderOpen('created')}
                                                    cancelDateRange={() => cancelDateRange('created')}
                                                    handleDateChange={(value: any, key: string) => handleDateChange(value, key, 'created')}
                                                    applyDateRange={() => applyDateRange('created')}
                                                    date={createdRange}
                                                />
                                            </div>
                                            <div className="px-4 mt-4">
                                                <Label className="text-[13px]">Contract Start Date</Label>
                                                <RangeCalender
                                                    calendarOpen={calendarOpen?.contract}
                                                    handleCalenderOpen={() => handleCalenderOpen('contract')}
                                                    cancelDateRange={() => cancelDateRange('contract')}
                                                    handleDateChange={(value: any, key: string) => handleDateChange(value, key, 'contract')}
                                                    applyDateRange={() => applyDateRange('contract')}
                                                    date={contStartRange}
                                                />
                                            </div>
                                            <div className="px-4 mt-4">
                                                <Label className="text-[13px]">Amount Range</Label>
                                                <SearchableSelect
                                                    options={amountRangeOptions}
                                                    value={filterData?.amount ?? ''}
                                                    onValueChange={(value) => updateFilterData('amount', value)}
                                                    placeholder="Select Amount Range"
                                                    selectClassName="mt-1 w-full"
                                                    showAsDropdown={true}
                                                    showSearch={false}
                                                />
                                            </div>
                                            <div className="p-4 flex items-center justify-between gap-2 w-full">
                                                <Button
                                                    variant="secondaryoutline"
                                                    size='sm'
                                                    className="w-full"
                                                    onClick={handleResetFilter}
                                                >
                                                    Reset Filter
                                                </Button>
                                                <Button
                                                    variant='primary'
                                                    size='sm'
                                                    className="w-full"
                                                    onClick={handleApplyFilter}
                                                >
                                                    Apply Filter
                                                </Button>
                                            </div>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                {selectedProposals?.length > 0 && <div className="flex items-center gap-2">
                                    <span className="text-[13px]">{selectedProposals?.length} Selected</span>
                                    <span className="text-[#4D4DFF] cursor-pointer text-[13px]" onClick={() => handleClearSelection()}>Clear</span>
                                </div>}
                            </div>
                            {selectedProposals?.length > 0 && <div className="flex items-center gap-3">
                                <Button
                                    variant="secondaryoutline"
                                    className="flex items-center gap-2 bg-white hover:bg-white hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                                    onClick={() => handleRenewModal()}
                                >
                                    <Repeat size={16} strokeWidth={2} />
                                    Renew
                                </Button>
                                {/* <Button
                                    variant="secondaryoutline"
                                    className="flex items-center gap-2 bg-white hover:bg-white hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                                >
                                    <Send size={16} strokeWidth={2} />
                                    Send
                                </Button> */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="secondaryoutline"
                                            className="flex items-center gap-2 bg-white hover:bg-white hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                                        >
                                            More
                                            <ChevronDown size={16} strokeWidth={2} />
                                        </Button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        align="end"
                                        sideOffset={8}
                                        className="w-48 rounded-xl p-2 shadow-lg border-[#E2E4E9]"
                                    >
                                        <React.Fragment>
                                            <DropdownMenuItem
                                                onClick={() => markasExpired()}
                                                className={`gap-3 cursor-pointer py-2`}
                                            >
                                                <span className="w-5"><Trash2 size={16} strokeWidth={2} /></span>
                                                Mark as Expired
                                            </DropdownMenuItem>
                                        </React.Fragment>
                                        <React.Fragment>
                                            <DropdownMenuItem
                                                onClick={() => movetoDraft()}
                                                className={`gap-3 cursor-pointer py-2`}
                                            >
                                                <span className="w-5"><Trash2 size={16} strokeWidth={2} /></span>
                                                Move to Draft
                                            </DropdownMenuItem>
                                        </React.Fragment>
                                        <React.Fragment>
                                            <DropdownMenuSeparator />

                                            <DropdownMenuItem
                                                onClick={() => bulkDelete()}
                                                className={`gap-3 cursor-pointer text-red-600 focus:text-red-600`}
                                            >
                                                <span className="w-5"><Trash2 size={16} strokeWidth={2} /></span>
                                                Delete
                                            </DropdownMenuItem>
                                        </React.Fragment>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>}
                        </div>
                        <div className={`h-[60vh] ${proposalList?.data?.length === 0 ? "flex items-center justify-center" : ""}`} data-testid={`proposal-list-${proposalList?.data?.length}`}>
                            {(!proposalList.loading && proposalList?.data?.length == 0) ? (
                                <div className="text-center max-w-[30vw]">
                                    <div>
                                        <img src="/assets/components/empty_proposal.svg" alt="No Proposals" className="mx-auto mb-4" />
                                    </div>
                                    <div>
                                        <h2 className="font-medium mb-2">No Proposals Yet</h2>
                                        <p className="text-[#525866]">Create, send, and track client proposals all in one place. Start by adding your first proposal to streamline your engagement process.</p>
                                    </div>
                                    <Button onClick={() => addNewProposal()} variant="primary" className="mt-6 bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                                        <Plus size={16} strokeWidth={2} color="white" />
                                        Add Proposal
                                    </Button>
                                </div>
                            )
                                :
                                <>
                                    <ProposalTable
                                        data={proposalList?.data ?? []}
                                        loading={proposalList.loading}
                                        pagination={pagination}
                                        handlePageChange={handlePageChange}
                                        onReviewProposal={handleReviewProposal}
                                        onEditProposal={handleEditProposal}
                                        copyProposal={handleCopyProposal}
                                        markLostProposal={handleMarkLostProposal}
                                        onDeleteProposal={handleDeleteModalOpen}
                                        handlePreviewProposal={handlePreviewProposal}
                                        handleSelectAll={handleSelectAll}
                                        allRowSelected={allRowSelected}
                                        handleSelectRow={handleSelectRow}
                                        selectedProposals={selectedProposals}
                                    />
                                </>
                            }
                        </div>
                    </div>
                </div>
            </div>
            <ProposalDetailsDrawer
                open={openProposalDrawer}
                setOpen={setOpenProposalDrawer}
                stepOrder={drawerStepOrder}
                currentStep={currentStep}
                setCurrentStep={setCurrentStep}
                onEditProposal={handleEditProposal}
                copyProposal={handleCopyProposal}
                markLostProposal={handleMarkLostProposal}
                onDeleteProposal={handleDeleteModalOpen}
                proposalDetails={proposalDetails}
                loading={proposalDetailsLoading}
                appliedColor={proposalDetails?.proposal_theme_data?.theme_color || '#375dfb'}
                getEmbedUrl={getEmbedUrl}
                thumbnailType={thumbnailType}
                handleThumbnailType={handleThumbnailType}
                getServicePriceLabel={getServicePriceLabel}
                getServicePriceValue={getServicePriceValue}
                getIndivisualServicePriceValue={getIndivisualServicePriceValue}
                getServiceEndDate={getServiceEndDate}
                handlePreviewProposal={handlePreviewProposal}
                proposalLink={proposalLink}
                handleCopyProposalLink={handleCopyProposalLink}
            />
        </>
    );
}
