'use client';
import { Badge, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, ExportIcon, Input, Label, MultiSelect, SearchableSelect, Separator, Spinner, useToast } from "@spmfrontend/ui-components";
import { FunnelX, ListFilter, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ServiceTable from "./ServiceTable";
import { apiDelete, apiGet } from "@/app/helper/api";
import { formatUSD } from "@/lib/utils";
import { useDataStore } from "@/app/store/data.store";
import { useDebounce } from "@/hooks/useDebounce";
import { format } from "date-fns";
import { uniqBy } from 'lodash';

const priceTypeOptions = [
    { label: "Fixed", value: "FIXED" },
    { label: "Unit Price", value: "UNIT_PRICE" },
    { label: "Minimum Price", value: "MINIMUM_PRICE" },
    { label: "Price Range", value: "PRICE_RANGE" },
    { label: 'Included', value: 'INCLUDED' }
]

const billingTypeOptions = [
    { label: "Recurring", value: "RECURRING" },
    { label: "One Off", value: "ONE_OFF" },
    { label: "Deposit", value: "DIPOSIT" }
]

const priceChargeTypeOptions = [
    { label: "Per Day", value: "PER_DAY" },
    { label: "Per Week", value: "PER_WEEK" },
    { label: "Per Month", value: "PER_MONTH" },
    { label: "Per Year", value: "PER_YEAR" }
]

const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" }
]

const proposalRangeOptions = [
    { label: '0-5', value: '0-5' },
    { label: '5-10', value: '5-10' },
    { label: '10-20', value: '10-20' },
    { label: '20-50', value: '20-50' },
    { label: '>50', value: '>50' }
]

const SERVICE_EXPORT_HEADERS = [
  { label: "Services Name", key: "service_name" },
  { label: "Price Type", key: "price_type" },
  { label: "Billing Type", key: "billing_type" },
  { label: "Active services", key: "active_proposals" },
  { label: "Status", key: "status" },
  { label: "Tax rate", key: "tax_rate" },
  { label: "Price", key: "price" },
  { label: "Create On", key: "created_at" },
  { label: "Create By", key: "created_by" },
];


export default function ServiceListPage() {
    const router = useRouter();
    const toast = useToast();
    const customfetch = useDataStore((s: any) => s.fetch);
    const cache = useDataStore((s: any) => s.cache);
    const bussinessUserList = cache["userList"];
    const [serviceList, setServiceList] = useState<any>({ data: null, loading: false, error: null });
    const [pagination, setPagination] = useState<{ page: number; limit: number, totalPage: number }>({ page: 1, limit: 10, totalPage: 1 });
    const [deleteServiceDialog, setDeleteServiceDialog] = useState<boolean>(false);
    const [deleteServiceLoading, setDeleteServiceLoading] = useState<boolean>(false);
    const [selectedServiceId, setSelectedServiceId] = useState<any>(null);
    const [showFilters, setShowFilters] = useState<boolean>(false);
    const [exportLoading, setExportLoading] = useState<boolean>(false);
    const [filterData, setFilterData] = useState<any>({
        priceType: [],
        billingType: [],
        status: "",
        activeProposals: '',
        createdBy: [],
    });
    const [userListOptions, setUserListOptions] = useState<any>([]);
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);

    const addNewService = () => {
        router.push("/proposal/services/create");
    }

    const handlePageChange = (data: any) => {
        setPagination({ ...pagination, page: data?.page || 1 });
    }

    const handleEditService = (id: string) => {
        router.push(`/proposal/services/details?id=${id}`);
    }

    const handleDeleteService = (service_id: string) => {
        setSelectedServiceId(service_id);
        setDeleteServiceDialog(true);
    }

    const handleDuplicateService = (service_id: string) => {
        router.push(`/proposal/services/create?service_id=${service_id}&create_type=copy`);
    }

    const getPriceType = (priceType: string) => {
        let currentType = priceTypeOptions.find((item: any) => item.value == priceType);
        return currentType?.label || "";
    }

    const getPriceChargeType = (priceChargeType: string) => {
        let currentType = priceChargeTypeOptions.find((item: any) => item.value == priceChargeType);
        return currentType?.label || "";
    }

    const getBillingMode = (billingMode: string) => {
        let currentType = billingTypeOptions.find((item: any) => item.value == billingMode);
        return currentType?.label || "";
    }

    const getPriceData = (serviceData: any) => {
        switch (serviceData?.price_type) {
            case 'FIXED':
                return `${formatUSD(serviceData?.price)}`;
            case 'MINIMUM_PRICE':
                return `From ${formatUSD(serviceData?.price)}`;
            case 'PRICE_RANGE':
                return `From ${formatUSD(serviceData?.price_range_start)} to ${formatUSD(serviceData?.price_range_end)}`;
            case 'UNIT_PRICE':
                return `${formatUSD(serviceData?.price)} ${getPriceChargeType(serviceData?.price_charge_type)}`;
            default:
                return '$0';
        }
    }

    const updateFilterData = (key: string, value: any) => {
        setFilterData((prev: any) => ({
            ...prev,
            [key]: value
        }));
    }

    const handleResetFilter = () => {
        setFilterData({
            priceType: "",
            billingType: "",
            status: "",
            activeProposals: '',
            createdBy: '',
        })
        setShowFilters(false);
        fetchServices();
    }

    const handleApplyFilter = () => {
        fetchServices(true);
        setShowFilters(false);
    }

    const fetchServices = async (applyFilter: boolean = false) => {
        setServiceList({ data: [], loading: true, error: null });
        let apiUrl = `/services/list?page=${pagination.page}&limit=${pagination.limit}`;
        if (applyFilter) {
            apiUrl = `${apiUrl}&price_type=${filterData.priceType?.length ? filterData.priceType?.join(',') : ''}&billing_type=${filterData.billingType?.length ? filterData.billingType?.join(',') : ''}&status=${filterData.status}&created_by=${filterData.createdBy?.length ? filterData.createdBy?.join(',') : ''}&active_proposals=${filterData.activeProposals}&search_term=${debouncedSearch}`;
        }
        await apiGet<any>(apiUrl)
            .then(res => {
                if (res?.data?.data && res.data.success) {
                    setServiceList({ data: res.data.data, loading: false, error: null });
                    setPagination({ page: res.data.pagination.currentPage || 1, limit: res.data.pagination.limit || 10, totalPage: res.data.pagination.totalPages || 1 });
                } else {
                    setServiceList({ data: [], loading: false, error: null });
                    setPagination({ page: 1, limit: 10, totalPage: 1 });
                }
            }).catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to fetch services", type: "error" });
                setServiceList({ data: [], loading: false, error: null });
                setPagination({ page: 1, limit: 10, totalPage: 1 });
            })
    }

    const deleteService = async () => {
        setDeleteServiceLoading(true);
        await apiDelete<any>(`/services?service_id=${selectedServiceId}`)
            .then(res => {
                if (res?.data?.success) {
                    setDeleteServiceLoading(false);
                    setSelectedServiceId(null);
                    setDeleteServiceDialog(false);
                    toast.push({ message: "Service deleted successfully", type: "success" });
                    router.push("/proposal/services/list");
                    fetchServices();
                }
            }).catch(err => {
                console.log('err in proposal list', err)
                setDeleteServiceLoading(false);
                toast.push({ message: "Failed to delete service", type: "error" });
            });
    }

    const isFilterApplied = () => {
        return filterData.priceType?.length || filterData.billingType?.length || filterData.status !== '' || filterData.createdBy?.length || filterData.activeProposals !== '';
    }

    const getAppliedFilterCount = () => {
        let count = 0;
        if (filterData.priceType?.length) count++;
        if (filterData.billingType?.length) count++;
        if (filterData.status !== '') count++;
        if (filterData.createdBy?.length) count++;
        if (filterData.activeProposals !== '') count++;
        return count;
    }

    const getBusinessUserList = async () => {
        let selected_keys = {
            id: true,
            first_name: true,
            last_name: true
        }
        customfetch("userList", () => apiGet<any>(`/users/list?selected_keys=${JSON.stringify(selected_keys)}`).then((r) => r.data).catch((err) => {
            console.log('error in getting user list', err);
        }));
    }

    const convertToCSV = (data: any[]) => {
        if (!data.length) return "";

        const headerRow = SERVICE_EXPORT_HEADERS
            .map(h => `"${h.label}"`)
            .join(",");
        const rows = data.map(item =>
            SERVICE_EXPORT_HEADERS.map(h => {
                let value = item[h.key];

                if (h.key == 'price_type') {
                    value = getPriceType(value);
                }
                if (h.key == 'billing_type') {
                    value = getBillingMode(value);
                }
                if (h.key == 'active_proposals') {
                    value = uniqBy(item?.proposal_services, 'proposal_id').length
                }
                if (h.key == 'status') {
                    value = value == 'ACTIVE' ? 'Active' : 'Inactive';
                }
                if (h.key == 'tax_rate') {
                    value = item.tax_rate == 'custom' ? `${item?.tax_custom_rate}%` : `${item?.tax_rate}%`
                }
                if (h.key == 'price') {
                    value = getPriceData(item);
                }
                if (h.key == 'created_at') {
                    value = item.created_at ? format(item?.created_at, "dd MMM yyyy") : "--";
                }
                if (h.key == 'created_by') {
                    value = `${item?.created_by_user?.first_name} ${item?.created_by_user?.last_name}`
                }
                if (typeof value === "boolean") {
                    value = value ? "Yes" : "No";
                }

                // handle null / undefined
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



    const exportServices = async () => {
        setExportLoading(true);
        await apiGet<any>(`/services/list?is_export=${true}`)
            .then(res => {
                const data = res?.data?.data || res?.data || [];
                if (!data.length) {
                    toast.push({ message: "No data to export", type: "error" });
                    return;
                }
                const csv = convertToCSV(data);
                downloadCSV(csv, `service_list_${format(new Date(), "yyyy-MM-dd_HH-mm")}.csv`);
                setExportLoading(false);
            }).catch(err => {
                console.log('err in proposal list', err)
                toast.push({ message: err?.message?.[0] || "Failed to export services", type: "error" });
                setExportLoading(false);
            })
    }

    useEffect(() => {
        if (bussinessUserList?.data?.data?.length > 0) {
            bussinessUserList?.data?.data.map((item: any) => {
                setUserListOptions((prev: any) => [...prev, { label: `${item.first_name} ${item.last_name}`, value: item.id }]);
            })
        }
    }, [bussinessUserList])

    useEffect(() => {
        fetchServices(true);
    }, [debouncedSearch]);


    useEffect(() => {
        fetchServices();
        getBusinessUserList();
    }, []);

    return (
        <>
            <Dialog open={deleteServiceDialog} onOpenChange={() => setDeleteServiceDialog(false)}>
                <DialogContent isClosable={false} className="w-[380px] rounded-[16px] py-6">
                    <DialogHeader>
                        <DialogTitle className="font-semibold text-center text-[16px]">
                            <div className="flex flex-col items-center  pb-4">
                                <Trash2 className="w-12 h-12 p-3 bg-[#FDEDF0] rounded-[16px] text-[#DF1C41]" />
                            </div>
                            Delete this service?
                        </DialogTitle>
                    </DialogHeader>

                    <p className="text-[14px] text-[#525866] text-center">
                        You are about to permanently delete this service. This change cannot be reverse
                    </p>

                    <Separator className="my-2" />

                    <DialogFooter>
                        <Button
                            disabled={deleteServiceLoading}
                            variant="secondaryoutline"
                            className="w-full"
                            onClick={() => setDeleteServiceDialog(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            disabled={deleteServiceLoading}
                            variant="danger"
                            className="w-full flex items-center gap-2"
                            onClick={() => deleteService()}
                        >
                            {deleteServiceLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Delete Service
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {serviceList.loading && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30">
                    <div className="absolute left-[55%] flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-5 shadow-lg">
                        <Spinner />
                        <p className="text-sm text-gray-600">Loading...</p>
                    </div>
                </div>
            )}
            <div className="px-8 py-6">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-2">
                        <Label className="font-[500] text-lg ">Services</Label>
                        <span className="text-[#525866] text-sm">Manage the services your firm provides, including pricing, descriptions, and billing modes.</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            disabled={exportLoading}
                            variant='outline'
                            className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                            onClick={() => exportServices()}
                        >
                            {exportLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ExportIcon size={14} className="fill-[#525866] group-hover:fill-[#375DFB]" />}
                            Export
                        </Button>
                        <Button
                            disabled={exportLoading}
                            onClick={() => addNewService()}
                            variant='primary'
                            className="flex gap-2 items-center bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
                        >
                            <Plus size={14} />
                            Add Service
                        </Button>
                    </div>
                </div>
                <div className="space-y-4 pt-8">
                    <div className={`bg-[#F2F3F9] rounded-[22px] p-4 h-[85vh] flex flex-col`}>
                        <div className="flex items-center justify-between pb-4 w-full">
                            <div className="relative w-[320px]">
                                <Search
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                                />
                                <Input
                                    placeholder="Search services"
                                    className="w-full pl-10 bg-white"
                                    onChange={(e) => setSearch(e?.target?.value)}
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                {isFilterApplied() && (
                                    <Button
                                        variant='secondaryoutline'
                                        className="flex items-center gap-2 bg-white"
                                        onClick={handleResetFilter}
                                    >
                                        <FunnelX size={16} />
                                        Clear
                                    </Button>
                                )}
                                <DropdownMenu open={showFilters} onOpenChange={setShowFilters}>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="secondaryoutline"
                                            className="bg-white h-[40px] border border-[#E2E4E9] flex gap-2 relative"
                                        >
                                            <ListFilter size={16} />
                                            Filter
                                            {isFilterApplied() && <Badge className="-top-1 -right-2 absolute z-10 h-5 min-w-5 rounded-full px-1 text-xs">
                                                {getAppliedFilterCount()}
                                            </Badge>}
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-[300px] border rounded-[10px] border-[#E2E4E9] p-0">
                                        <div className="flex items-center justify-between border-b border-[#E2E4E9] p-4">
                                            <span className="text-[13px] font-[450]">Filter</span>
                                            <X size={16} className="" />
                                        </div>
                                        <div className="px-4 mt-4">
                                            <Label className="text-[13px]">Price Type</Label>
                                            <MultiSelect
                                                selectList={priceTypeOptions}
                                                selectedValues={filterData?.priceType ?? []}
                                                updatedSelectedValues={(value) => updateFilterData('priceType', value)}
                                                listPlaceholder="Select Price Type"
                                                className="mt-1"
                                                showSearch={false}
                                            />
                                        </div>
                                        <div className="px-4 mt-4">
                                            <Label className="text-[13px]">Billing Type</Label>
                                            <MultiSelect
                                                selectList={billingTypeOptions}
                                                selectedValues={filterData?.billingType ?? []}
                                                updatedSelectedValues={(value) => updateFilterData('billingType', value)}
                                                listPlaceholder="Select billing Type"
                                                className="mt-1"
                                                showSearch={false}
                                            />
                                        </div>
                                        <div className="px-4 mt-4">
                                            <Label className="text-[13px]">Status</Label>
                                            <SearchableSelect
                                                options={statusOptions}
                                                value={filterData?.status ?? ''}
                                                onValueChange={(value) => updateFilterData('status', value)}
                                                placeholder="Select Status"
                                                selectClassName={`w-full mt-1`}
                                                showAsDropdown={true}
                                            />
                                        </div>
                                        <div className="px-4 mt-4">
                                            <Label className="text-[13px]">Active Proposals</Label>
                                            <SearchableSelect
                                                options={proposalRangeOptions}
                                                value={filterData?.activeProposals ?? ''}
                                                onValueChange={(value) => updateFilterData('activeProposals', value)}
                                                placeholder="Select range"
                                                selectClassName={`w-full mt-1`}
                                                showAsDropdown={true}
                                            />
                                        </div>
                                        <div className="px-4 mt-4">
                                            <Label className="text-[13px]">Created By</Label>
                                            <MultiSelect
                                                selectList={userListOptions}
                                                selectedValues={filterData?.createdBy ?? []}
                                                updatedSelectedValues={(value) => updateFilterData('createdBy', value)}
                                                listPlaceholder="Select range"
                                                className="mt-1"
                                                showSearch={true}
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

                        </div>
                        {(serviceList?.data?.length > 0) ?
                            <div className="w-full overflow-y-auto">
                                <ServiceTable
                                    data={serviceList?.data}
                                    loading={serviceList?.loading}
                                    pagination={pagination}
                                    handlePageChange={handlePageChange}
                                    onEditService={handleEditService}
                                    onDeleteService={handleDeleteService}
                                    duplicateService={handleDuplicateService}
                                    getPriceType={getPriceType}
                                    getBillingMode={getBillingMode}
                                    getPriceData={getPriceData}
                                />
                            </div>
                            :
                            !serviceList.loading && <div className="flex justify-center items-center h-full">
                                <div className="text-center max-w-[30vw] px-4">
                                    <div>
                                        <img src="/assets/components/empty_proposal.svg" alt="No Proposals" className="mx-auto mb-4" />
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <Label className="font-medium text-lg mb-2">No Services Added Yet</Label>
                                        <span className="text-[#525866] text-[14px]">Create your first service to build a standardized catalog and speed up your proposal creation process.</span>
                                    </div>
                                    <Button
                                        onClick={() => addNewService()}
                                        variant="primary" className="mt-6 bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                                        <Plus size={16} color="white" />
                                        Add Service
                                    </Button>
                                </div>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </>
    )
};
