import { initialTermsEditorValue } from "../../common/DefaultEditorValues";

export const TermsStep = ({
    proposalDetails
}: {
    proposalDetails: any;
}) => {
    return (
        <div className="p-4 h-[29rem] overflow-y-scroll">
            <span className="editor-html-data" dangerouslySetInnerHTML={{__html: proposalDetails?.terms_html_content ? proposalDetails?.terms_html_content : initialTermsEditorValue?.html}}></span>
        </div>
    );
};