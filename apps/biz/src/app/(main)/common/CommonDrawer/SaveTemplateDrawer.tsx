"use client";

import {
    Button,
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    LabelInput,
    Spinner
} from "@spmfrontend/ui-components";
import Editor from "../LexicalEditor";

const SaveTemplateDrawer = ({
    heading,
    tempData,
    handleTempData,
    open,
    setOpen,
    cancelTemplate,
    saveTemplate,
    editorValue,
    handleChnageTempEditor,
    saveTempLoading = false
}: {
    heading: string;
    tempData: any;
    handleTempData: any;
    open: boolean;
    setOpen: any;
    cancelTemplate: any;
    saveTemplate: any;
    editorValue: any;
    handleChnageTempEditor: any;
    saveTempLoading?: boolean
}) => {


    return (
        <Drawer direction="right" open={open} onOpenChange={setOpen}>
            <DrawerContent>
                <div className="relative bg-[#F6F8FA] h-full rounded-[10px]">
                    <DrawerHeader className="p-0 bg-white rounded-t-[10px]">
                        <DrawerTitle>
                            <div className="px-4 py-3 flex justify-between items-center border-b border-[#E2E4E9]">
                                <span>{heading}</span>
                                <div className="flex gap-2 items-center">
                                    <Button
                                        disabled={saveTempLoading}
                                        variant="secondaryoutline"
                                        onClick={cancelTemplate}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        disabled={saveTempLoading}
                                        variant="primary"
                                        onClick={saveTemplate}
                                    >
                                        {saveTempLoading && <Spinner className="mr-1 animate-spin" />}
                                        Save Template
                                    </Button>
                                </div>
                            </div>
                        </DrawerTitle>
                    </DrawerHeader>
                    <div className="p-4 bg-[#F6F8FA] h-[87vh] flex flex-col overflow-auto">
                        <div>
                            <LabelInput
                                onChange={(e) => handleTempData("template_name", e.target.value)}
                                value={tempData?.template_name}
                                id="template_name"
                                placeholder="Enter template name"
                                inputLabel="Template Name"
                                inputClassName="w-full"
                                fieldClassName=""
                                labelClassName="text-[13px]"
                            />
                        </div>

                        <div className="border border-[#E2E4E9] mt-4 rounded-[10px] h-full">
                            <Editor
                                placeholder="Start typing..."
                                onChange={handleChnageTempEditor}
                                initialValue={editorValue}
                            />
                        </div>
                    </div>
                </div>
            </DrawerContent>
        </Drawer>
    );
}

export default SaveTemplateDrawer;