'use client';

import { Button } from "@spmfrontend/ui-components";
import { Check, ChevronRight, Dot } from "lucide-react";
import AdditionalDocSignView from "./AdditionalDocSignView";
import { format } from "date-fns";

export const TermsStep = ({
    proposalDetails,
    handleViewAddDoc,
    selectedDoc,
    showAddDocView,
    setAddDocSignedValue,
    setExpendTerms,
    expendTerms,
    setExpendAddDocs,
    expendAddDocs,
    isCurrentUserSigned,
    getCurrentUserSignData,
    previewMode
}: {
    proposalDetails: any;
    handleViewAddDoc: any;
    selectedDoc: any;
    showAddDocView: any;
    setAddDocSignedValue: any;
    setExpendTerms: any;
    expendTerms: any;
    setExpendAddDocs: any;
    expendAddDocs: any;
    isCurrentUserSigned: any;
    getCurrentUserSignData: any;
    previewMode: boolean;

}) => {

    const handleToggleCard = (type: string) => {
        if (type === 'terms') {
            setExpendTerms(!expendTerms);
            if (expendTerms == false) {
                setExpendAddDocs(false);
            }
        } else if (type === 'addDocs') {
            setExpendAddDocs(!expendAddDocs);
            if (expendAddDocs == false) {
                setExpendTerms(false);
            }
        }
    }

    return (
        <>
            {showAddDocView ? 
                <div className="max-h-[62vh] overflow-y-scroll">
                    <AdditionalDocSignView
                        signaturePdfUrl={selectedDoc?.signed_pdf_url}
                        originalPdfUrl={selectedDoc?.original_pdf_url}
                        fields={selectedDoc?.fields}
                        setAddDocSignedValue={setAddDocSignedValue}
                        previewMode={previewMode}
                    />
                </div>
            :
                <div className="relative p-4 h-[62vh] overflow-y-scroll">
                    <div className={`p-4 border border-[#E2E4E9] rounded-[8px] transform duration-200 ease-in-out ${expendTerms ? 'h-[20rem] overflow-auto' : 'h-[3.8rem] overflow-hidden'}`}>
                        <div onClick={() => handleToggleCard('terms')} className="flex justify-between items-center cursor-pointer">
                            <span className="text-[14px] font-[500]">Terms</span>
                            <ChevronRight size={15} className={`transform duration-200 ease-in-out ${expendTerms ? 'rotate-90' : ''}`} />
                        </div>
                        <hr className="border border-[#E2E4E9] mt-5" />
                        {expendTerms && <span className="editor-html-data" dangerouslySetInnerHTML={{__html: proposalDetails?.terms_html_content}}></span>}
                    </div>
                    {proposalDetails?.addition_doc_urls?.length > 0 && <div className={`mt-3 p-4 border border-[#E2E4E9] rounded-[8px] transform duration-200 ease-in-out ${expendAddDocs ? 'h-[20rem] overflow-auto' : 'h-[3.8rem] overflow-hidden'}`}>
                        <div onClick={() => handleToggleCard('addDocs')} className="flex justify-between items-center cursor-pointer">
                            <span className="text-[14px] font-[500]">Additional Documents</span>
                            <ChevronRight size={15} className={`transform duration-200 ease-in-out ${expendAddDocs ? 'rotate-90' : ''}`} />
                        </div>
                        <hr className="border border-[#E2E4E9] mt-5" />
                        {expendAddDocs &&
                            <div className="flex flex-col gap-2 mt-3">
                                {proposalDetails?.addition_doc_urls?.map((doc: any, idx: number) => (
                                    <div key={idx} className="border border-[#E2E4E9] rounded-[12px] flex items-center justify-between p-4">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src="/assets/components/pdf_format.svg"
                                                alt="PDF Icon"
                                                className="w-10 h-10"
                                            />
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[13px] font-[500]">{doc?.originalName}</span>
                                                <div className={`flex items-center rounded-full w-fit pe-3 ${doc?.signed_pdf_url ? 'text-[#176448] bg-[#CBF5E5]' : 'text-[#525866] bg-[#F6F8FA]'}`}>
                                                    <Dot size={20} className={`text-[14px] ${doc?.signed_pdf_url ? 'text-[#176448]' : 'text-[#525866]'}`} />
                                                    <span className="text-[10px]">{doc?.signed_pdf_url ? 'Signed' : 'Not Signed'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <Button
                                                variant="default"
                                                size="sm"
                                                style={{ backgroundColor: proposalDetails?.proposal_theme_data?.theme_color || '#375dfb' }}
                                                onClick={() => handleViewAddDoc(doc, idx)}
                                            >
                                                {(doc?.fields?.length == 0 || doc?.signed_pdf_url || previewMode) ? 'View' : 'Review & Sign'}
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        }
                    </div>}
                    {isCurrentUserSigned() &&
                        <div className="sticky bottom-0 mt-3 p-4 bg-[#E8FDF6] w-full">
                            <div className="flex items-center gap-3">
                                <div className="p-[2px] rounded-full border-2 border-[#2D9F75]">
                                    <Check size={12} color="#2D9F75" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <div>You have already signed this proposal</div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[#525866]">Signed:</span>
                                        <span className="proposal-signature-input">{getCurrentUserSignData()?.signature}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[#525866]">Time:</span>
                                        <span className="font-[600]">{getCurrentUserSignData()?.signed_at ? format(getCurrentUserSignData()?.signed_at, 'eeee, MMMM dd, yyyy hh:mm a') : ''}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    }
                </div> 
            }
        </>
    );
};