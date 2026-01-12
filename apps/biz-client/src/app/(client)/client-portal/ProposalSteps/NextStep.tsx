export const NextStep = ({
    proposalDetails
}: {
    proposalDetails: any
}) => {
    return (
        <div className="p-4 h-[62vh] overflow-y-scroll">
            <span className="editor-html-data" dangerouslySetInnerHTML={{__html: proposalDetails?.next_html_content}}></span>
        </div>
    )
}