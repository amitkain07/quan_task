import { initialNextStepsEditorValue } from "../../common/DefaultEditorValues"

export const NextStep = ({
    proposalDetails
}: {
    proposalDetails: any
}) => {
    return (
        <div className="px-8 py-4 h-[29rem] overflow-y-scroll">
            <span className="editor-html-data" dangerouslySetInnerHTML={{__html: proposalDetails?.next_html_content ? proposalDetails?.next_html_content : initialNextStepsEditorValue?.html}}></span>
        </div>
    )
}