export const TermsStep = ({
    proposalDetails,
}: {
    proposalDetails: any;
}) => {
    return (
        <>
            <div className="p-4 h-[62vh] overflow-y-scroll">
                <div className="p-4 border border-[#E2E4E9] rounded-[8px]">
                    <span className="editor-html-data" dangerouslySetInnerHTML={{__html: proposalDetails?.terms_html_content}}></span>
                </div>
            </div>
        </>
    );
};