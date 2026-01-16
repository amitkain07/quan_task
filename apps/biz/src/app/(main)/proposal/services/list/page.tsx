'use client';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, ExportIcon, Input, Label } from "@spmfrontend/ui-components";
import { ListFilter, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ServiceTable from "./ServiceTable";

export default function ServiceListPage() {
    const router = useRouter();
    const [serviceList, setServiceList] = useState<any>({ data: null, loading: false, error: null });
    const [pagination, setPagination] = useState<{ page: number; limit: number, totalPage: number }>({ page: 1, limit: 10, totalPage: 1 });
    const [statusFilter, setStatusFilter] = useState<string | null>(null);


    const dummyData = [
        {
            id: 1,
            serviceName: "Monthly Bookkeeping",
            priceType: "Fixed",
            billingMode: "Recurring",
            activeServices: 4,
            status: "Active",
            taxRate: "0%",
            price: "$200",
            tags: "Bookkeeping",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 2,
            serviceName: "BAS Preparation & Lodgement",
            priceType: "Unit Price",
            billingMode: "Milestone",
            activeServices: 4,
            status: "Inactive",
            taxRate: "0%",
            price: "$46 per hour",
            tags: "Business Advisory",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 3,
            serviceName: "Payroll Processing",
            priceType: "Unit Price",
            billingMode: "Milestone",
            activeServices: 4,
            status: "Inactive",
            taxRate: "0%",
            price: "$2,500",
            tags: "Payroll",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 4,
            serviceName: "Payroll Price Range",
            priceType: "Price Range",
            billingMode: "Milestone",
            activeServices: 4,
            status: "Inactive",
            taxRate: "0%",
            price: "From $420 - $700",
            tags: "Payroll",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 5,
            serviceName: "Business Advisory Session",
            priceType: "Unit Price",
            billingMode: "Milestone",
            activeServices: 4,
            status: "Inactive",
            taxRate: "0%",
            price: "$46 per hour",
            tags: "Business Advisory",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 6,
            serviceName: "Year-End Tax Return",
            priceType: "Fixed",
            billingMode: "Recurring",
            activeServices: 4,
            status: "Active",
            taxRate: "0%",
            price: "$200",
            tags: "Payroll",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 7,
            serviceName: "Financial Statements Preparation",
            priceType: "Fixed",
            billingMode: "Milestone",
            activeServices: 4,
            status: "Inactive",
            taxRate: "0%",
            price: "$2,500",
            tags: "Training",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 8,
            serviceName: "New Business Setup",
            priceType: "Fixed",
            billingMode: "Recurring",
            activeServices: 4,
            status: "Active",
            taxRate: "0%",
            price: "$200",
            tags: "Training",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
        {
            id: 9,
            serviceName: "Xero/QuickBooks Software Setup",
            priceType: "Included",
            billingMode: "--",
            activeServices: 4,
            status: "Active",
            taxRate: "0%",
            price: "Included",
            tags: "Software Setup",
            createdOn: '',
            createdBy: "Jonthan Banks",
        },
        {
            id: 10,
            serviceName: "CFO Advisory Monthly Package",
            priceType: "Included",
            billingMode: "--",
            activeServices: 4,
            status: "Active",
            taxRate: "0%",
            price: "Included",
            tags: "Software Setup",
            createdOn: "15 Aug 2025",
            createdBy: "Jonthan Banks",
        },
    ];

    const filteredData = statusFilter
        ? dummyData.filter((item) => item.status === statusFilter)
        : dummyData;


    const addNewService = () => {
        router.push("/proposal/services/create");
    }

    const handlePageChange = (data: any) => {
        setPagination({ ...pagination, page: data?.page || 1 });
    }

    const handleEditService = (id: string) => {
        router.push(`/proposal/services/details/${id}`);
    }

    const handleDeleteService = () => {
        console.log("Delete Service");
    }

    return (
        <>
            <div className="flex flex-col ">
                <div className="py-4 px-10 flex justify-between items-center w-full">
                    <div className="flex flex-col gap-2">
                        <Label className="font-[500] text-lg ">Services</Label>
                        <span className="text-[#525866] text-sm">Manage the services your firm provides, including pricing, descriptions, and billing modes.</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            variant='outline'
                            className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]"
                        >
                            <ExportIcon size={14} className="fill-[#525866] group-hover:fill-[#375DFB]" />
                            Export
                        </Button>
                        <Button
                            onClick={() => addNewService()}
                            variant='primary'
                            className="flex gap-2 items-center bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7] text-white text-sm"
                        >
                            <Plus size={14} />
                            Add Service
                        </Button>
                    </div>
                </div>
                <div className="px-8 py-3 ">
                    <div className={`bg-[#F2F3F9] rounded-[22px] p-4 h-[85vh] flex flex-col`}>
                        <div className="flex flex-shrink-0 gap-3 pb-4 items-start w-full">
                            <div className="relative w-[320px]">
                                <Search
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0A0A0A]"
                                />
                                <Input
                                    placeholder="Search services"
                                    className="w-full pl-10 bg-white"
                                />
                            </div>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="secondary"
                                        className="bg-white h-[40px] border border-[#E5E5E5] flex gap-2"
                                    >
                                        <ListFilter size={16} />
                                        Filter
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-[200px]">
                                    <DropdownMenuItem onClick={() => console.log("Active")}>
                                        Price Type
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => console.log("Inactive")}>
                                        Billing Mode
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => console.log("Newest First")}>
                                        Service Type
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <p className="px-2 py-1 text-xs text-gray-500">Status</p>
                                    <DropdownMenuItem onClick={() => console.log("Active")}>
                                        Active
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => console.log("Inactive")}>
                                        Inactive
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => console.log("Clear Filter")}>
                                        Clear Filter
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                        </div>
                        {(serviceList?.data?.length == null) ?
                            <div className="w-full overflow-y-auto">
                                <ServiceTable
                                    data={dummyData}
                                    loading={serviceList?.loading}
                                    pagination={pagination}
                                    handlePageChange={handlePageChange}
                                    onEditService={handleEditService}
                                    onDeleteService={handleDeleteService}
                                />
                            </div>
                            :
                            <div className="flex justify-center items-center h-full">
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
            </div >
        </>
    )
};
