"use client";

import { Button, ExportIcon } from "@spmfrontend/ui-components";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProposalListPage() {
    const router = useRouter();
    const addNewProposal = () => {
        router.push("/proposal/create");
    }

  return (
    <div className="px-8 py-6">
        <div className="flex justify-between items-center">
            <div className="flex flex-col">
                <h1 className="font-[500]">Proposals</h1>
                <span className="text-[#525866] text-[12px]">Create, send, and track client proposals with ease </span>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" className="group border-[#E2E4E9] text-[#525866] hover:shadow-[0px_1px_2px_0px_#5258660F] hover:border-[#375DFB] hover:text-[#375DFB]">
                    {/* <img src="/assets/components/export.svg" alt="export" /> */}
                    <ExportIcon className="fill-[#525866] group-hover:fill-[#375DFB]" />
                    Export
                </Button>
                <Button onClick={() => addNewProposal()} variant="primary" className="bg-[#375DFB] hover:shadow-[0px_1px_2px_0px_#375DFB14] hover:bg-[#2d4ed7]">
                    <Plus size={16} strokeWidth={2} color="white" />
                    Add Proposal
                </Button>
            </div>
        </div>
    </div>
  );
}
