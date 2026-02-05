'use client';
import { useEffect, useRef, useState } from "react";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, Label, RowActionMenu, Separator, Spinner, Switch, useToast } from "@spmfrontend/ui-components";
import { ArrowLeft, Clock, Copy, Dot, Edit, Loader2, MessageCircleQuestionMark, MoreVertical, RefreshCcw, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import ActiveProposalTable from "./ActiveProposalTable";
import { DialogTitle } from "@radix-ui/react-dialog";
import { apiDelete, apiGet, apiPost } from "@/app/helper/api";
import { format } from "date-fns";

const columns = [
    "Client",
    "Proposal Name",
    "Status",
];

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
    // { label: "Deposit", value: "DIPOSIT" }
]

const priceChargeTypeOptions = [
    { label: "Per Day", value: "PER_DAY" },
    { label: "Per Week", value: "PER_WEEK" },
    { label: "Per Month", value: "PER_MONTH" },
    { label: "Per Year", value: "PER_YEAR" }
]

const deliveryOptions = [
    { label: "1 Day", value: "1_day" },
    { label: "2 Days", value: "2_days" },
    { label: "3 Days", value: "3_days" },
    { label: "4 Days", value: "4_days" },
    { label: "5 Days", value: "5_days" },
    { label: "1 Week", value: "1_week" },
    { label: "2 Weeks", value: "2_weeks" },
    { label: "1 Month", value: "1_month" },
    { label: "6 Weeks", value: "6_weeks" },
    { label: "2 Months", value: "2_months" },
    { label: "3 Months", value: "3_months" },
]

export default function ServiceDetailsPage() {
    const searchParams = useSearchParams();
    const id = searchParams.get('id') || '';
    const router = useRouter();
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const toast = useToast();
    const [serviceDetails, setServiceDetails] = useState<any>(null);
    const [proposalList, setProposalList] = useState<any>({ data: null, loading: false, error: null });
    const [pagination, setPagination] = useState<{ page: number; limit: number, totalPage: number }>({ page: 1, limit: 3, totalPage: 1 });
    const [toggle, setToggle] = useState(false);
    const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [dialogType, setDialogType] = useState<"inactive" | "delete" | "active" | null>(null);

    const handleBack = () => {
        router.back();
    }

    const deActivateService = async () => {
        let payload = {
            service_id: id,
            status: "INACTIVE"
        }
        setStatusUpdateLoading(true);
        await apiPost<any>(`/services/status/update`, payload)
            .then(res => {
                if (res?.data?.success) {
                    setStatusUpdateLoading(false);
                    setToggle(false);
                    setDialogType(null);
                    toast.push({ message: "Service de-activated successfully", type: "success" });
                    getServiceDetails();
                }
            }).catch(err => {
                console.log('err in proposal list', err)
                setStatusUpdateLoading(false);
                toast.push({ message: "Failed to de-activate service", type: "error" });
            });
    }

    const activateService = async () => {
        let payload = {
            service_id: id,
            status: "ACTIVE"
        }
        setStatusUpdateLoading(true);
        await apiPost<any>(`/services/status/update`, payload)
            .then(res => {
                if (res?.data?.success) {
                    setStatusUpdateLoading(false);
                    setToggle(true);
                    setDialogType(null);
                    toast.push({ message: "Service activated successfully", type: "success" });
                    getServiceDetails();
                }
            }).catch(err => {
                console.log('err in proposal list', err)
                setStatusUpdateLoading(false);
                toast.push({ message: "Failed to activate service", type: "error" });
            });
    }

    const deleteService = async () => {
        setStatusUpdateLoading(true);
        await apiDelete<any>(`/services?service_id=${id}`)
            .then(res => {
                if (res?.data?.success) {
                    setStatusUpdateLoading(false);
                    setDialogType(null);
                    toast.push({ message: "Service deleted successfully", type: "success" });
                    router.push("/proposal/services/list");
                }
            }).catch(err => {
                console.log('err in proposal list', err)
                setStatusUpdateLoading(false);
                toast.push({ message: "Failed to delete service", type: "error" });
            });
    }

    const handlePageChange = (data: any) => {
        setPagination({ ...pagination, page: data?.page || 1 });
    }

    const handleToggleChange = (checked: boolean) => {
        if (!checked) {
            setDialogType("inactive");
        } else {
            setDialogType("active");
        }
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
                return `$${serviceData?.price}`;
            case 'MINIMUM_PRICE':
                return `From $${serviceData?.price}`;
            case 'PRICE_RANGE':
                return `From $${serviceData?.price_range_start} to $${serviceData?.price_range_end}`;
            case 'UNIT_PRICE':
                return `$${serviceData?.price} ${getPriceChargeType(serviceData?.price_charge_type)}`;
            default:
                return '$0';
        }
    }

    const duplicateService = () => {
        router.push(`/proposal/services/create?service_id=${id}&create_type=copy`);
    }

    const getServiceDetails = async () => {
        setLoading(true);
        await apiGet<any>(`/services?service_id=${id}`)
            .then(res => {
                if (res?.data?.data && res.data.success) {
                    setLoading(false);
                    setServiceDetails(res.data.data);
                    setProposalList({ data: res.data.data.proposals, loading: false, error: null });
                    setToggle(res.data.data.status == "ACTIVE");
                }
            })
            .catch(err => {
                setLoading(false);
                console.log('err in proposal list', err)
                toast.push({ message: "Failed to fetch services", type: "error" });
            })
    }

    const getDeliveryValue = (value: string) => {
        const selectedOption = deliveryOptions.find((option: any) => option.value === value);
        return selectedOption ? selectedOption.label : "";
    }

    useEffect(() => {
        getServiceDetails();
    }, [id])

    return (
        <>
            {loading && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30">
                    <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-5 shadow-lg">
                        <Spinner />
                        <p className="text-sm text-gray-600">Loading...</p>
                    </div>
                </div>
            )}
            <div className="flex flex-col">
                <div className="py-4 px-10 flex justify-between items-center w-full">
                    <div className="flex items-center gap-2">
                        <div onClick={() => handleBack()} className="rounded-full bg-[#F6F8FA] p-3 cursor-pointer hover:bg-[#e5e5e7]">
                            <ArrowLeft size={20} className='text-[#525866]' />
                        </div>
                        <Label className="font-[500] text-lg">Details Service</Label>
                    </div>
                    <div className="flex items-center gap-4">
                        <RowActionMenu
                            trigger={
                                <Button
                                    variant="ghost"
                                    className="h-10 w-10 mr-2 rounded-md border flex items-center justify-center border-[#E2E4E9]"
                                >
                                    <MoreVertical size={16} className="text-[#525866]" />
                                </Button>
                            }
                            actions={[
                                {
                                    label: "Duplicate",
                                    onClick: () => duplicateService(),
                                    icon: <Copy size={16} />,
                                    visible: true
                                },
                                {
                                    label: "Delete",
                                    onClick: () => setDialogType("delete"),
                                    icon: <Trash2 size={16} />,
                                    variant: "danger",
                                    visible: true
                                },
                            ]}
                        />
                        <Button
                            onClick={() => router.push(`/proposal/services/create?id=${id}`)}
                            variant='secondaryoutline'
                            className="flex gap-2 items-center text-sm"
                        >
                            <Edit size={16} />
                            Edit Service
                        </Button>
                    </div>
                </div>
                <div className="px-8 py-3">
                    <div className={`bg-[#F2F3F9] rounded-[22px] h-[85vh]`}>
                        {!loading && <div ref={scrollRef} className='px-4 pt-4 flex flex-col lg:flex-row gap-5 items-start h-[83vh]   overflow-y-auto'>
                            <div className="flex flex-col gap-5">
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 sm:p-6 items-start w-full rounded-[12px]">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-4">
                                        <Label className='text-[16px] font-semibold'>Service Details</Label>
                                    </div>
                                    <div className="mt-5 flex flex-col gap-1">
                                        <Label className="text-[14px] font-semibold">Serive Name</Label>
                                        <span className="text-[#525866]">{serviceDetails?.service_name}</span>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[14px] font-semibold">Tags</Label>
                                        <div className="flex gap-4">
                                            {serviceDetails?.tags?.map((tag: any, index: number) => (
                                                <span key={index} className="bg-[#F6F8FA] rounded-md px-2 py-1 capitalize text-[13px]">{tag?.toLowerCase()}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="mt-6 flex flex-col">
                                        <Label className="text-[14px] font-semibold">Description</Label>
                                        <span className="text-[#525866] mt-1 3xl:max-w-7xl 2xl:max-w-4xl xl:max-w-2xl lg:max-w-lg" dangerouslySetInnerHTML={{ __html: serviceDetails?.description_html }}></span>
                                    </div>
                                </div>
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 items-start w-full rounded-[12px]">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-6">
                                        <Label className='text-[16px] font-semibold'>Service Terms</Label>
                                    </div>
                                    <div className="mt-4 flex flex-col pb-5 border-b border-[#E2E4E9]">
                                        <span className="text-[#525886] mt-1 3xl:max-w-7xl 2xl:max-w-4xl xl:max-w-2xl lg:max-w-lg" dangerouslySetInnerHTML={{ __html: serviceDetails?.service_terms_html }} ></span>
                                    </div>

                                    {serviceDetails?.revision_limit > 0 && <div className="flex flex-col mt-4 ">
                                        <div className="flex  justify-between items-center">
                                            <Label className='text-[14px] font-semibold'>Service Limits</Label>
                                        </div>

                                        <div className='flex items-center gap-3 pt-4 text-[#757985]'>
                                            <div className='flex items-center gap-2'>
                                                <RefreshCcw size={20} />
                                                <Label className='text-[14px]'>{serviceDetails?.revision_limit} Revisions</Label>
                                            </div>
                                            <Dot size={26} />
                                            <div className='flex items-center gap-2'>
                                                <Clock size={20} />
                                                <Label className='text-[14px]'>{getDeliveryValue(serviceDetails?.support_period)}</Label>
                                            </div>
                                            <Dot size={26} />
                                            <div className='flex items-center gap-2'>
                                                <Clock size={20} />
                                                <Label className='text-[14px]'>{getDeliveryValue(serviceDetails?.delivery_time)}</Label>
                                            </div>
                                        </div>
                                    </div>}
                                </div>
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 items-start w-full rounded-[12px] max-w-full overflow-x-auto ">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-6">
                                        <Label className='text-[16px] font-semibold'>Active Proposals</Label>
                                    </div>
                                    <div className="pt-7 w-full overflow-y-auto">
                                        <ActiveProposalTable
                                            data={proposalList.data}
                                            columns={columns}
                                            pagination={pagination}
                                            handlePageChange={handlePageChange}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 lg:w-0 w-full">
                                <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 items-start w-full rounded-[12px]">
                                    <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-4">
                                        <Label className='text-[16px] font-semibold'>Pricing</Label>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[14px]">Price Type</Label>
                                        <span className="text-[#525866] capitalize">{getPriceType(serviceDetails?.price_type)}</span>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[14px]">Price Amount</Label>
                                        <span className="text-[#525866]">{getPriceData(serviceDetails?.price)}</span>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[14px]">Tax rate</Label>
                                        <span className="text-[#525866]">{serviceDetails?.tax_rate == 'custom' ? `${serviceDetails?.tax_custom_rate}%` : `${serviceDetails?.tax_rate}%`}</span>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1">
                                        <Label className="text-[14px]">Billing Type</Label>
                                        <span className="text-[#525866]">{getBillingMode(serviceDetails?.billing_type)}</span>
                                    </div>
                                </div>
                                <div className="flex justify-center items-center">
                                    <div className="flex-1 flex-col gap-3 bg-white border border-[#E2E4E9] p-6 mt-5 items-start w-full rounded-[12px]">
                                        <div className="flex flex-col justify-center items-start gap-2 border-b border-[#E2E4E9] pb-4">
                                            <Label className='text-[16px] font-semibold'>Meta</Label>
                                        </div>
                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[14px]">Created at</Label>
                                            <span className="text-[#525866]">{serviceDetails?.created_at ? format(serviceDetails?.created_at, 'dd MMM yyyy, hh:mm') : '--'}</span>
                                        </div>
                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[14px]">Created by</Label>
                                            <span className="text-[#525866]">{serviceDetails?.created_by_user?.first_name + ' ' + serviceDetails?.created_by_user?.last_name}</span>
                                        </div>
                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[14px]">Updated at</Label>
                                            <span className="text-[#525866]">{serviceDetails?.updated_at ? format(serviceDetails?.updated_at, 'dd MMM yyyy, hh:mm') : '--'}</span>
                                        </div>
                                        <div className="mt-4 flex flex-col gap-1">
                                            <Label className="text-[14px]">Updated by</Label>
                                            <span className="text-[#525866]">{serviceDetails?.updated_by_user?.first_name + ' ' + serviceDetails?.updated_by_user?.last_name}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white mt-5 p-6 justify-center items-center border border-[#E2E4E9] rounded-[12px] w-full">
                                    <div className="flex justify-between items-center lg:items-start">
                                        <div className="flex lg:flex-col xl:flex-row gap-2">
                                            <Label className="text-[14px]">Service Status</Label>
                                            {toggle ? <span className="text-[#2D9F75]">(Active)</span> : <span className="text-[#AF1D38]">(Inactive)</span>}
                                        </div>
                                        <Switch
                                            checked={toggle}
                                            onCheckedChange={handleToggleChange}
                                            className="data-[state=checked]:bg-[#2D9F75] data-[state=unchecked]:bg-[#D5D5D5]"
                                        />
                                    </div>
                                    <div className="py-2">
                                        <span className="text-[12px] text-[#525866]">
                                            {!toggle ? 'This service is no longer available to be used in new proposals. Turn this on if you want this service to be selectable during proposal creation.'
                                                : 'This service is enabled and available to be used in new proposals. Turn this off if you no longer want this service to be selectable during proposal creation.'}
                                        </span>
                                    </div>
                                    <Dialog open={dialogType !== null} onOpenChange={() => setDialogType(null)}>
                                        <DialogContent isClosable={false} className="w-[380px] rounded-[16px] py-6">

                                            {/* Inactive Dialog */}
                                            {dialogType === "inactive" && (
                                                <>
                                                    <DialogHeader>
                                                        <DialogTitle className="font-semibold text-center text-[16px]">
                                                            <div className="flex flex-col items-center  pb-4">
                                                                <MessageCircleQuestionMark fill="#F17B2C" className="w-16 h-16 p-2 bg-[#FEF3EB] rounded-[16px] text-white" />
                                                            </div>
                                                            Inactive this service?
                                                        </DialogTitle>
                                                    </DialogHeader>

                                                    <p className="text-sm text-[#525866] text-center px-5">
                                                        This service will no longer be available for use in new proposals. Existing proposals that include this service will not be affected. You can reactivate it at any time.
                                                    </p>

                                                    <Separator className="my-2" />

                                                    <DialogFooter>
                                                        <Button
                                                            disabled={statusUpdateLoading}
                                                            variant="secondaryoutline"
                                                            className="w-full"
                                                            onClick={() => {
                                                                setToggle(true);
                                                                setDialogType(null);
                                                            }}
                                                        >
                                                            Cancel
                                                        </Button>

                                                        <Button
                                                            disabled={statusUpdateLoading}
                                                            variant="danger"
                                                            className="w-full flex items-center gap-2"
                                                            onClick={() => deActivateService()}
                                                        >
                                                            {statusUpdateLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                                            Yes, Inactive
                                                        </Button>
                                                    </DialogFooter>
                                                </>
                                            )}

                                            {dialogType === "active" && (
                                                <>
                                                    <DialogHeader>
                                                        <DialogTitle className="font-semibold text-center text-[16px]">
                                                            <div className="flex flex-col items-center  pb-4">
                                                                <MessageCircleQuestionMark fill="#F17B2C" className="w-16 h-16 p-2 bg-[#FEF3EB] rounded-[16px] text-white" />
                                                            </div>
                                                            Active this service?
                                                        </DialogTitle>
                                                    </DialogHeader>

                                                    <p className="text-sm text-[#525866] text-center px-5">
                                                        This service will now be available for use in new proposals.
                                                    </p>

                                                    <Separator className="my-2" />

                                                    <DialogFooter>
                                                        <Button
                                                            disabled={statusUpdateLoading}
                                                            variant="secondaryoutline"
                                                            className="w-full"
                                                            onClick={() => {
                                                                setToggle(false);
                                                                setDialogType(null);
                                                            }}
                                                        >
                                                            Cancel
                                                        </Button>

                                                        <Button
                                                            disabled={statusUpdateLoading}
                                                            variant="default"
                                                            className="w-full flex items-center gap-2 bg-[#287F6E] hover:bg-[#226e5f] text-white"
                                                            onClick={() => activateService()}
                                                        >
                                                            {statusUpdateLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                                            Yes, Activate
                                                        </Button>
                                                    </DialogFooter>
                                                </>
                                            )}

                                            {/* Delete Dialog */}
                                            {dialogType === "delete" && (
                                                <>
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
                                                            disabled={statusUpdateLoading}
                                                            variant="secondaryoutline"
                                                            className="w-full"
                                                            onClick={() => setDialogType(null)}
                                                        >
                                                            Cancel
                                                        </Button>

                                                        <Button
                                                            disabled={statusUpdateLoading}
                                                            variant="danger"
                                                            className="w-full flex items-center gap-2"
                                                            onClick={() => deleteService()}
                                                        >
                                                            {statusUpdateLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                                            Delete Service
                                                        </Button>
                                                    </DialogFooter>
                                                </>
                                            )}

                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>
                        </div>}
                    </div>
                </div>
            </div>
        </>
    )
}
