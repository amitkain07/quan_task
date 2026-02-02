
export const ServicesStep = ({
    proposalDetails,
    selectedPackage
}: {
    proposalDetails: any;
    selectedPackage: any;
}) => {
    return (
        <div className="p-4 h-[62vh] overflow-y-auto mb-2">
            <div className="border-b border-[#E2E4E9] w-full pb-2 text-[15px] font-[450]">Services</div>
            {(selectedPackage ? selectedPackage?.services?.filter((service: any) => !service?.is_optional) : proposalDetails?.proposal_services?.filter((service: any) => !service?.is_optional))?.map((service: any, idx: number) => (
                <div key={idx} className="border-b border-[#E2E4E9] py-4 px-2">
                    <div className="bg-[#F2F3F9] py-3 px-2 text-[14px] font-[500]">{service?.service_name}</div>
                    <div className="mt-4 ps-2">
                        <span className="font-[450]">Description:</span>
                        <p className="text-[#0A0D14] my-2 font-[350]" dangerouslySetInnerHTML={{__html: service?.service?.description_html}}></p>
                    </div>
                    <div className="mt-4 ps-2">
                        <span className="font-[450]">Services Terms:</span>
                        <p className="text-[#0A0D14] my-2 font-[350]" dangerouslySetInnerHTML={{__html: service?.service?.service_terms_html}}></p>
                    </div>
                </div>
            ))}
        </div>
    )
}