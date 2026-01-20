"use client";

import { Button, Dialog, DialogContent, DialogFooter, DialogTitle, DialogTrigger, ExportIcon, useToast } from "@spmfrontend/ui-components";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProposalTabs from "./ProposalTabs";
import ProposalTable from "./ProposalTable";
import { apiDelete, apiGet } from "@/app/helper/api";
import Cookies from 'js-cookie';

export type proposalStatuses = "All" | "DRAFT" | "AWAITING_ACCEPTANCE" | "ACCEPTED" | "LOST" | "WON" | "WORK_STARTED" | "ENDING_SOON" | "EXPIRED";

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

export default function ProposalListPage() {
    const router = useRouter();
    const toast = useToast();
    const [status, setStatus] = useState<proposalStatuses>("All");
    const [proposalList, setProposalList] = useState<any>({ data: null, loading: false, error: null });
    const [statusCounts, setStatusCounts] = useState<any>(defaultStatusCounts);
    const [pagination, setPagination] = useState<{ page: number; limit: number, totalPage: number }>({ page: 1, limit: 10, totalPage: 1 });
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [currentProposal, setCurrentProposal] = useState<any>(null);

    const addNewProposal = () => {
        router.push("/proposal/create");
    }

    const fetchProposals = async () => {
        setProposalList({ data: null, loading: true , error: null });
        await apiGet<any>(`/proposal/list?page=${pagination.page}&limit=${pagination.limit}&status=${status}`)
        .then(res => {
            if(res?.data?.data && res.data.success) {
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
            setProposalList({ data: [], loading: false, error: err});
            setStatusCounts(defaultStatusCounts);
            setPagination({ page: 1, limit: 10, totalPage: 1 });
        });
    }

    useEffect(() => {
        fetchProposals();
    }, [status]);

    const handlePageChange = (data: any) => {
        setPagination({ ...pagination, page: data?.page || 1 });
    }

    const handleEditProposal = (proposalId: string) => {
        try {
            apiGet<any>(`/proposal?proposal_id=${proposalId}`)
            .then(res => {
                if(res?.data?.data && res.data.success) {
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

    const handleDeleteModalOpen = (proposalId: string) => {
        const proposal = proposalList.data.find((proposal: any) => proposal.id === proposalId);
        setCurrentProposal(proposal);
        setOpenDeleteDialog(true);
    }

    const handleDeleteProposal = (proposalId: string) => {
        try {
            if(!proposalId) {
                return toast.push({ message: "Proposal Id is required", type: "error" });
            }
            apiDelete<any>(`/proposal?proposal_id=${proposalId}`)
            .then(res => {
                if(res.data.success) {
                    setOpenDeleteDialog(false);
                    toast.push({ message: "Proposal deleted successfully", type: "success" });
                    fetchProposals();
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

    const handlePreviewProposal = (proposalData: any) => {
        let token = Cookies.get('__session') || Cookies.get('__org_session') || Cookies.get('clerk_session');
        window.open(`${process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL}/client-portal?client_id=${proposalData?.client?.id}&proposal_id=${proposalData?.id}&token=${token}&is_preview=true`, '_blank');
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
            <div className="px-8 py-6">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="font-[500]">Proposals</h1>
                        <span className="text-[#525866] text-[12px]">Create, send, and track client proposals with ease </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]">
                            <ExportIcon className="fill-[#525866] group-hover:fill-[#375DFB]" />
                            Export
                        </Button>
                        <Button onClick={() => addNewProposal()} variant="primary" className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                            <Plus size={16} strokeWidth={2} color="white" />
                            Add Proposal
                        </Button>
                    </div>
                </div>
                <div className="space-y-4 pt-8">
                    <ProposalTabs status={status} onChange={setStatus} statusCounts={statusCounts} />
                    <div className={`bg-[#F2F3F9] rounded-[22px] p-4 h-[80vh] overflow-y-auto ${proposalList?.data?.length === 0 || proposalList.loading ? "flex items-center justify-center" : ""}`} data-testid={`proposal-list-${proposalList?.data?.length}`}>
                        {proposalList.loading && (
                            <div className="text-center text-[#8A8F98]">
                                Loading proposals...
                            </div>
                        )}
                        {proposalList?.data?.length > 0 ?
                            <ProposalTable 
                                data={proposalList?.data ?? []} 
                                loading={proposalList.loading} 
                                pagination={pagination}
                                handlePageChange={handlePageChange}
                                onEditProposal={handleEditProposal}
                                onDeleteProposal={handleDeleteModalOpen}
                                handlePreviewProposal={handlePreviewProposal}
                            />
                            :
                            !proposalList.loading && (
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
                        }
                    </div>
                </div>
            </div>
        </>
    );
}
