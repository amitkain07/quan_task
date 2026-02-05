'use client';

import { Button, Label, SearchableSelect } from "@spmfrontend/ui-components";
import Editor from "../common/LexicalEditor";
import { Save } from "lucide-react";
import { useEffect } from "react";

export default function TermsAndSign({
    handleTermsTemplateDrawer,
    handleTermsChangeEditor,
    termsEditorValue,
    handleTermsChange,
    termsData,
    termsTempListOptions,
    loadedRef
}: {
    handleTermsTemplateDrawer: any;
    handleTermsChangeEditor: any;
    termsEditorValue: any;
    handleTermsChange: any;
    termsData: any;
    termsTempListOptions: any;
    loadedRef: any;
}) {

    useEffect(() => {
        if (loadedRef) {
            loadedRef.current = false;
        }
    }, []);

    return (
        <div className="bg-[#F2F3F9] max-w-[85rem] mx-auto h-[78vh] m-3 rounded-[24px] p-4">
            <div className="bg-white h-full overflow-auto rounded-[20px] p-6">
                <div className="border-b border-[#E2E4E9] flex flex-col gap-1 pb-5">
                    <h1 className="font-[500] text-[15px]">Terms & Signature</h1>
                    <span className="text-[#525866] font-[350] text-[13px]">Review the agreement details and provide your electronic signature to proceed.</span>
                </div>

                <div className="mt-4 flex flex-col gap-1">
                    <Label className="text-[13px]">Terms Template</Label>
                    <SearchableSelect
                        options={termsTempListOptions}
                        value={termsData.template_id}
                        onValueChange={(value) => handleTermsChange('template_id', value)}
                        placeholder="Select template"
                        selectClassName={`w-full`}
                        showAsDropdown={true}
                    />
                </div>

                <div className="border border-[#E2E4E9] mt-4 rounded-[10px] h-[350px]">
                    <Editor
                        placeholder="Start typing..."
                        onChange={handleTermsChangeEditor}
                        initialValue={termsEditorValue}
                        loadedRef={loadedRef}
                    />
                </div>

                <div className="mt-3">
                    <Button
                        variant="primary"
                        className="flex items-center gap-2"
                        onClick={handleTermsTemplateDrawer}
                    >
                        <Save size={14} />
                        Save As Template
                    </Button>
                </div>
            </div>
        </div>
    )
}