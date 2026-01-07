export const BrochureStep = ({
    proposalDetails,
}: {
    proposalDetails: any;
}) => {

    const pdfUrl = proposalDetails?.content_pdf_data?.url;

    if (!pdfUrl) return null;

    return (
        <div className="w-full h-[29rem] rounded-b-[10px] overflow-hidden">
        <iframe
            src={`https://docs.google.com/gview?url=${encodeURIComponent(pdfUrl)}&embedded=true`}
            className="w-full h-full"
            title="PDF Preview"
        />
    </div>
    );
};