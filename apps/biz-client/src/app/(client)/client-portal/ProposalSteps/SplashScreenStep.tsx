"use client";

import { Button } from "@spmfrontend/ui-components";
import { format } from "date-fns";
import { ChevronRight } from "lucide-react";

export const SplashScreenStep = ({
    proposalData,
    appliedColor,
    handleCurrentThemeStep
}: {
    proposalData: any;
    appliedColor: string;
    handleCurrentThemeStep: (step: string) => void;
}) => {
    return (
        <div className="relative flex flex-col items-center justify-center h-[100vh]">
            {proposalData?.organization?.logo_url &&
                <img
                    src={proposalData?.organization?.logo_url}
                    alt="Organization Logo"
                    className="w-20 h-20"
                />
            }
            <span className="font-[450] text-[17px] mt-2">Proposal from {proposalData?.organization?.organization_name}</span>
            <div className="mt-3 flex flex-col gap-1">
                <div className="flex items-center gap-8">
                    <span className="text-[13px]">For</span>
                    <div className="flex items-center gap-2">
                        <span className="text-[13px]">:</span>
                        <span className="text-[13px]">{proposalData?.client?.client_name}</span>
                    </div>
                </div>
                <div className="flex items-center gap-5">
                    <span className="text-[13px]">Date</span>
                    <div className="flex items-center gap-2">
                        <span className="text-[13px]">:</span>
                        <span className="text-[13px]">{proposalData?.updated_at ? format(proposalData?.updated_at, 'dd/MM/yyyy') : format(new Date(), 'dd/MM/yyyy')}</span>
                    </div>
                </div>
            </div>
            <Button
                variant="default"
                style={{ backgroundColor: appliedColor }}
                className="flex items-center gap-2 mt-3"
                onClick={() => handleCurrentThemeStep('Introduction')}
            >
                View Proposal
                <ChevronRight size={16} />
            </Button>
            <div className="flex items-center gap-1 absolute bottom-1">
                <span className="text-[#525866] text-[13px]">Powered by</span>
                <img
                    src="/assets/login/sole-practice-logo.svg"
                    alt="Logo"
                    className="h-8"
                />
            </div>
        </div>
    )
}