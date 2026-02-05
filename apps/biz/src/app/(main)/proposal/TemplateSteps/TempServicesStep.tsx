
export const TempServicesStep = ({
    proposalDetails
}: {
    proposalDetails: any;
}) => {
    return (
        <div className="p-4 h-[29rem] overflow-y-auto mb-2">
            <div className="border-b border-[#E2E4E9] w-full pb-2 text-[15px] font-[450]">Services</div>
            {proposalDetails?.proposal_services?.length == 0 && <div className="text-[#c42222] text-[13px] font-[350] px-4 py-2 border border-[#ffd3d3] mt-2 rounded-[10px] bg-[#ff000026]">At least one service is required to create a proposal</div>}
            {proposalDetails?.proposal_services?.map((service: any, idx: number) => (
                <div key={idx} className="border-b border-[#E2E4E9] py-4 px-2">
                    <div className="border-b border-[#E2E4E9] pb-4 text-[14px] font-[500]">{service?.service_name}</div>
                    <div className="mt-4">
                        <span className="font-[450]">Description:</span>
                        <p className="text-[#0A0D14] my-2 font-[350]" dangerouslySetInnerHTML={{__html: service?.service?.description_html}}></p>
                    </div>
                    <div className="mt-4">
                        <span className="font-[450]">Services Terms:</span>
                        <p className="text-[#0A0D14] my-2 font-[350]" dangerouslySetInnerHTML={{__html: service?.service?.service_terms_html}}></p>
                    </div>
                </div>
            ))}
        </div>
    )
}