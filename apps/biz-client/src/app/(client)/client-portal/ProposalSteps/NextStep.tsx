import { Check, CheckCircle, Hourglass, Info, XCircle } from "lucide-react";

export const NextStep = ({
    proposalDetails,
    isAgrementSigned,
    isAgrementDeclined,
    previewMode
}: {
    proposalDetails: any;
    isAgrementSigned: any;
    isAgrementDeclined: any;
    previewMode: any;
}) => {
    return (
        <div className="p-4 h-[62vh] overflow-y-scroll">
            {(proposalDetails?.engagement_data?.some((item: any) => item?.signed_at) || previewMode) &&
                <>
                    <div className="mx-3 py-9 px-6 rounded-[10px] bg-[#FF44051A] relative overflow-hidden">
                        <span className="text-[24px] font-[450]">Proposal Signed!</span>
                        <img
                            src='/assets/components/sign-img-one.svg'
                            alt="sign"
                            className="absolute right-[6rem] bottom-0"
                        />
                        <img
                            src='/assets/components/sign-img-two.svg'
                            alt="sign"
                            className="absolute right-0 top-0"
                        />
                    </div>
                    <div className={`p-4 mx-3 mt-4 rounded-[10px] ${isAgrementSigned() ? 'bg-[#39a67e38]' : isAgrementDeclined() ? 'bg-[#FF44051A]' : 'bg-[#E6F0FE]'}`}>
                        <div className="flex items-center gap-4">
                            {isAgrementSigned() ?
                                <CheckCircle size={20} color="#2D9F75" /> :
                                isAgrementDeclined() ?
                                    <XCircle size={20} color="#FF44051A" /> :
                                    <Info size={20} color="#6366F3" />
                            }
                            <div className="flex flex-col">
                                <div className="font-[500]">{isAgrementSigned() ? 'All signatures have signed' : isAgrementDeclined() ? 'Agreement Declined' : 'Required signatures'}</div>
                                <div className="mt-1">
                                    {proposalDetails?.engagement_data?.map((item: any, idx: number) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            {item?.sign_status == 'pending' ? 
                                                <Hourglass size={16} color="#6366F3" /> :
                                                item?.sign_status == 'accepted' ?
                                                    <div className="p-[2px] rounded-full bg-[#2D9F75]">
                                                        <Check size={12} color="#fff" />
                                                    </div> :
                                                    <XCircle size={16} color="#FF44051A" />
                                            }
                                            <span className="text-[13px] text-[#3c3d40]">{item?.signatory_name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            }
            <span className="editor-html-data" dangerouslySetInnerHTML={{ __html: proposalDetails?.next_html_content }}></span>
        </div>
    )
}